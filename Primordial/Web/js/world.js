// ===================== 3D WORLD (three.js r128) =====================
// Draws whatever the engine says. Never changes the rules or uses the game's seeded dice.
const $ = (id) => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

const W = (function () {
  'use strict';
  const { CH, meterLevel } = ENG;
  let S = null,
    renderer,
    scene,
    camera,
    sky,
    envGroup,
    actorGroup,
    fxGroup,
    envUpdate = () => {},
    envStep = () => {};
  let sprites = new Map(),
    neighbors = [],
    predator = null,
    fx = [],
    shake = 0,
    HFOV = 50,
    eraToken = 0,
    sheltered = 0,
    calm = false,
    lvlNow = 0,
    titleMode = false,
    labMode = false,
    labRig = null,
    onPick = null;
  const CAM = {
    yaw: 0,
    pitch: 0,
    tYaw: 0,
    tPitch: 0,
    zoom: 1,
    tZoom: 1,
    drag: null,
    base: V3(0, 5, 17),
    target: V3(0, 3.6, 0),
  };
  const HUE_ME = 186 / 360,
    HUE_NB = 28 / 360;
  let BOUNDS = { x: [-6.6, 6.6], y: [1, 6.6], z: [-2.5, 2.5] };
  const U = { t: { value: 0 } }; // shared clock for every shader

  // ---------- textures ----------
  const TEX = {};
  const canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')];
  };
  const tex = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  };
  const memo = (k, f) => TEX[k] || (TEX[k] = f());
  const glowTex = () =>
    memo('glow', () => {
      const [c, g] = canvas(128, 128),
        r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255,255,255,1)');
      r.addColorStop(0.25, 'rgba(255,255,255,.5)');
      r.addColorStop(0.6, 'rgba(255,255,255,.1)');
      r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    });
  const smokeTex = () =>
    memo('smoke', () => {
      const [c, g] = canvas(128, 128);
      for (let i = 0; i < 6; i++) {
        const x = 64 + rnd(-18, 18),
          y = 64 + rnd(-18, 18),
          q = rnd(26, 44),
          r = g.createRadialGradient(x, y, 0, x, y, q);
        r.addColorStop(0, 'rgba(255,255,255,.35)');
        r.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = r;
        g.fillRect(0, 0, 128, 128);
      }
      return new THREE.CanvasTexture(c);
    });
  const badgeTex = (gene) =>
    memo('b_' + gene, () => {
      const [c, g] = canvas(128, 128);
      g.fillStyle = GCOL[gene];
      g.beginPath();
      g.arc(64, 64, 54, 0, 7);
      g.fill();
      g.lineWidth = 9;
      g.strokeStyle = '#fff';
      g.stroke();
      drawIcon(g, gene, 64, 64, 68, '#fff');
      return tex(c);
    });
  const labelTex = (gene) =>
    memo('l_' + gene, () => {
      const [c, g] = canvas(320, 72);
      g.fillStyle = 'rgba(6,20,32,.92)';
      g.beginPath();
      g.roundRect ? g.roundRect(4, 8, 268, 56, 28) : g.rect(4, 8, 268, 56);
      g.fill();
      g.fillStyle = GCOL[gene];
      g.beginPath();
      g.arc(36, 36, 22, 0, 7);
      g.fill();
      drawIcon(g, gene, 36, 36, 30, '#fff');
      g.fillStyle = '#fff';
      g.font = '800 30px Nunito, sans-serif';
      g.textBaseline = 'middle';
      g.fillText('NEW GENE!', 72, 38);
      return tex(c);
    });
  const soilTex = () =>
    memo('soil', () => {
      const [c, g] = canvas(1024, 512),
        r = g.createLinearGradient(0, 0, 0, 512);
      r.addColorStop(0, '#7d5a35');
      r.addColorStop(0.06, '#5f4126');
      r.addColorStop(0.35, '#3c2614');
      r.addColorStop(1, '#1c1009');
      g.fillStyle = r;
      g.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 620; i++) {
        const y = rnd(8, 512),
          l = rnd(-18, 26);
        g.fillStyle = `rgba(${(70 + l) | 0},${(46 + l * 0.7) | 0},${(26 + l * 0.4) | 0},.55)`;
        g.beginPath();
        g.ellipse(rnd(0, 1024), y, rnd(2, 11), rnd(1.5, 6), rnd(0, 3), 0, 7);
        g.fill();
      }
      for (let i = 0; i < 30; i++) {
        let x = rnd(0, 1024),
          y = 0,
          a = rnd(-0.5, 0.5);
        g.strokeStyle = `rgba(186,150,104,${rnd(0.18, 0.4)})`;
        g.lineWidth = rnd(1, 3);
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < rnd(8, 20); k++) {
          a += rnd(-0.35, 0.35);
          x += Math.sin(a) * 11;
          y += 8;
          g.lineTo(x, y);
        }
        g.stroke();
      }
      return tex(c);
    });
  // faces are painted once and shared by every cell
  function faceTex(kind, blink) {
    return memo('f_' + kind + (blink ? '_b' : ''), () => {
      const [c, g] = canvas(256, 256);
      g.lineCap = 'round';
      g.lineJoin = 'round';
      const ink = '#0c2433';
      for (const sx of [-1, 1]) {
        const x = 128 + sx * 41,
          y = 112;
        if (blink || kind === 'sleep') {
          g.strokeStyle = ink;
          g.lineWidth = 8;
          g.beginPath();
          g.arc(x, y - 6, 15, 0.35, Math.PI - 0.35);
          g.stroke();
        } else if (kind === 'sick') {
          g.strokeStyle = ink;
          g.lineWidth = 8;
          g.beginPath();
          g.moveTo(x - 11, y - 11);
          g.lineTo(x + 11, y + 11);
          g.moveTo(x + 11, y - 11);
          g.lineTo(x - 11, y + 11);
          g.stroke();
        } else {
          g.fillStyle = '#fff';
          g.beginPath();
          g.ellipse(x, y, 23, kind === 'worry' ? 27 : 25, 0, 0, 7);
          g.fill();
          g.fillStyle = ink;
          g.beginPath();
          g.arc(
            x + (kind === 'worry' ? 0 : 3),
            y + (kind === 'worry' ? -4 : 2),
            kind === 'worry' ? 11 : 15,
            0,
            7,
          );
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(x + 7, y - 6, 5, 0, 7);
          g.fill();
        }
        if (kind === 'worry' && !blink) {
          g.strokeStyle = ink;
          g.lineWidth = 6;
          g.beginPath();
          g.moveTo(x - sx * 14, y - 42);
          g.lineTo(x + sx * 14, y - 33);
          g.stroke();
        }
        if (kind === 'happy' || kind === 'sleep' || kind === 'proud') {
          g.fillStyle = 'rgba(255,120,150,.5)';
          g.beginPath();
          g.ellipse(128 + sx * 68, 144, 15, 9, 0, 0, 7);
          g.fill();
        }
      }
      g.strokeStyle = ink;
      g.fillStyle = ink;
      g.lineWidth = 8;
      g.beginPath();
      if (kind === 'proud') {
        g.moveTo(104, 146);
        g.quadraticCurveTo(128, 150, 152, 146);
        g.quadraticCurveTo(148, 182, 128, 182);
        g.quadraticCurveTo(108, 182, 104, 146);
        g.fill();
        g.fillStyle = '#ff7d94';
        g.beginPath();
        g.ellipse(128, 173, 12, 7, 0, 0, 7);
        g.fill();
      } else if (kind === 'happy') {
        g.arc(128, 144, 20, 0.35, Math.PI - 0.35);
        g.stroke();
      } else if (kind === 'worry') {
        g.ellipse(128, 164, 9, 11, 0, 0, 7);
        g.fill();
      } else if (kind === 'sick') {
        g.moveTo(104, 164);
        g.quadraticCurveTo(116, 152, 128, 164);
        g.quadraticCurveTo(140, 176, 152, 164);
        g.stroke();
      } else {
        g.arc(128, 146, 11, 0.3, Math.PI - 0.3);
        g.stroke();
      }
      return tex(c);
    });
  }

  const glowMat = (color, op = 1) =>
    new THREE.SpriteMaterial({
      map: glowTex(),
      color,
      transparent: true,
      opacity: op,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
  const glow = (color, op, size) => {
    const s = new THREE.Sprite(glowMat(color, op));
    s.scale.setScalar(size);
    return s;
  };
  const std = (color, o = {}) =>
    new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8, metalness: 0 }, o));

  // ---------- shaders ----------
  const SKY_V = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,1.,1.); }';
  const SKY_F = `precision highp float; varying vec2 vUv; uniform vec3 a,b,c,rayCol,tint; uniform float t,rays,horizon,mixT,aspect,stars;
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float y=vUv.y; vec3 col=y>horizon?mix(b,a,smoothstep(horizon,1.,y)):mix(c,b,smoothstep(0.,horizon,y));
 col=mix(col,tint,mixT*(.55+.45*n(vUv*3.+t*.05)));
 vec2 p=vec2((vUv.x-.62)*aspect,1.25-y); float ang=atan(p.x,p.y); float r=n(vec2(ang*9.+t*.06,t*.05))*.6+n(vec2(ang*23.-t*.09,3.))*.4;
 r=smoothstep(.42,.95,r)*smoothstep(1.35,.15,length(p)); col+=rayCol*r*rays;
 col+=(n(vUv*vec2(4.*aspect,4.)+t*.03)-.5)*.035;
 if(stars>0.){ vec2 g=floor(vUv*vec2(150.*aspect,150.)); float s=step(.9965,h(g)); col+=s*stars*(.5+.5*sin(t*2.+h(g+3.)*40.))*smoothstep(.45,1.,y); }
 col+=(h(gl_FragCoord.xy)-.5)/160.; gl_FragColor=vec4(col,1.); }`;
  function setSky(a, b, c, o = {}) {
    const u = sky.material.uniforms;
    u.a.value.set(a);
    u.b.value.set(b);
    u.c.value.set(c);
    u.rays.value = o.rays || 0;
    u.rayCol.value.set(o.rayCol || '#ffffff');
    u.horizon.value = o.horizon == null ? 0.5 : o.horizon;
    u.tint.value.set(o.tint || b);
    u.mixT.value = 0;
    u.stars.value = o.stars || 0;
  }

  const CELL_V = `uniform float t,ph,wob; varying vec3 vN,vV,vP; void main(){ vec3 p=position; float w=sin(p.x*3.+t*2.1+ph)*sin(p.y*3.4-t*1.7+ph*1.3)*sin(p.z*2.6+t*1.3); p+=normal*w*wob; vP=position; vec4 mv=modelViewMatrix*vec4(p,1.); vN=normalize(normalMatrix*(normal+w*wob*2.)); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
  const CELL_F = `precision highp float; uniform vec3 col,rim; uniform float t,ph,dull,flash,alpha; varying vec3 vN,vV,vP;
void main(){ vec3 N=normalize(vN),V=normalize(vV); float f=1.-max(dot(N,V),0.); float up=N.y*.5+.5; vec3 L=normalize(vec3(-.35,.75,.55));
 vec3 c=mix(col*.62,col*1.12,up*.75+.2); c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.92,.88,1.)+.06,dull);
 float g=sin(vP.x*11.+ph)*sin(vP.y*12.+t*.4)*sin(vP.z*10.-ph); c+=smoothstep(.45,.8,g)*.13;
 c+=rim*pow(f,2.4)*1.05; c+=rim*smoothstep(.62,.7,f)*smoothstep(.86,.74,f)*.22;
 float s=pow(max(dot(reflect(-L,N),V),0.),46.); c+=s*.95; float s2=pow(max(dot(reflect(-normalize(vec3(.5,-.6,.5)),N),V),0.),14.); c+=rim*s2*.18;
 c=mix(c,vec3(1.),flash); gl_FragColor=vec4(c,clamp(alpha+pow(f,1.6)*.5+s,0.,1.)); }`;
  const TAIL_V = `uniform float t,ph,wob; varying vec3 vN,vV,vP; void main(){ vec3 p=position; float k=max(0.,-p.y); p.x+=sin(k*3.4-t*7.+ph)*.2*k; p.z+=cos(k*2.6-t*6.+ph)*.12*k; vP=p; vec4 mv=modelViewMatrix*vec4(p,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;

  // ripples of sunlight on the sea floor
  function caustics(mat, color, amt) {
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uT = U.t;
      sh.uniforms.uC = { value: new THREE.Color(color) };
      sh.uniforms.uA = { value: amt };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
        .replace(
          '#include <fog_vertex>',
          '#include <fog_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;',
        );
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vWp; uniform float uT,uA; uniform vec3 uC; float ca(vec2 p){ float v=0.; vec2 q=p; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.3+uT*.6),cos(q.x*1.2-uT*.5)); v+=1./(1.+22.*abs(sin(q.x)*cos(q.y))); } return v/3.; }',
        )
        .replace(
          '#include <fog_fragment>',
          'gl_FragColor.rgb+=uC*uA*pow(ca(vWp.xz*.55),1.6);\n#include <fog_fragment>',
        );
    };
    return mat;
  }

  // ---------- shared geometry ----------
  const GEO = {};
  function initGeo() {
    GEO.sphere = new THREE.SphereGeometry(1, 32, 24);
    GEO.sphereLo = new THREE.SphereGeometry(1, 12, 10);
    GEO.knot = new THREE.TorusKnotGeometry(0.3, 0.06, 64, 7, 2, 3);
    GEO.ring = new THREE.TorusGeometry(1, 0.05, 8, 44);
    GEO.plasmid = new THREE.TorusGeometry(0.26, 0.08, 10, 28);
    GEO.ico = new THREE.IcosahedronGeometry(0.13, 0);
    GEO.cone = new THREE.ConeGeometry(0.05, 0.28, 6);
    GEO.face = new THREE.PlaneGeometry(1.95, 1.95);
    GEO.tail = new THREE.CylinderGeometry(0.07, 0.02, 1.5, 6, 14, true);
    GEO.tail.translate(0, -0.75, 0);
    GEO.collar = new THREE.CylinderGeometry(0.62, 0.3, 0.6, 20, 1, true);
    GEO.collar.translate(0, 0.3, 0);
    GEO.capsule = GEO.sphere;
  }

  // ---------- init ----------
  function init(cv, pickCb) {
    onPick = pickCb;
    renderer = new THREE.WebGLRenderer({
      canvas: cv,
      antialias: true,
      powerPreference: 'high-performance',
    });
    pr = Math.min(2, window.devicePixelRatio || 1);
    renderer.setPixelRatio(pr);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 300);
    sky = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: SKY_V,
        fragmentShader: SKY_F,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          t: U.t,
          a: { value: new THREE.Color() },
          b: { value: new THREE.Color() },
          c: { value: new THREE.Color() },
          rayCol: { value: new THREE.Color() },
          tint: { value: new THREE.Color() },
          rays: { value: 0 },
          horizon: { value: 0.5 },
          mixT: { value: 0 },
          aspect: { value: 1 },
          stars: { value: 0 },
        },
      }),
    );
    sky.frustumCulled = false;
    sky.renderOrder = -100;
    envGroup = new THREE.Group();
    actorGroup = new THREE.Group();
    fxGroup = new THREE.Group();
    scene.add(sky, envGroup, actorGroup, fxGroup);
    initGeo();
    resize();
    window.addEventListener('resize', resize);
    cv.addEventListener('webglcontextlost', (e) => e.preventDefault());
    // drag to look, tap to inspect, wheel or pinch to zoom
    const pts = new Map();
    let pinch = 0;
    cv.addEventListener('pointerdown', (e) => {
      pts.set(e.pointerId, e);
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (_) {}
      CAM.drag = {
        x: e.clientX,
        y: e.clientY,
        yaw: CAM.tYaw,
        pitch: CAM.tPitch,
        moved: pts.size > 1,
      };
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) * CAM.tZoom;
      }
    });
    cv.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, e);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        CAM.tZoom = clampZ(
          pinch / Math.max(20, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
        );
        if (CAM.drag) CAM.drag.moved = true;
        return;
      }
      const d = CAM.drag;
      if (!d) return;
      const dx = e.clientX - d.x,
        dy = e.clientY - d.y;
      if (Math.hypot(dx, dy) > 8) d.moved = true;
      if (!d.moved) return;
      CAM.tYaw = Math.max(-0.7, Math.min(0.7, d.yaw - dx * 0.006));
      CAM.tPitch = Math.max(-0.15, Math.min(0.35, d.pitch + dy * 0.004));
    });
    const end = (e) => {
      const d = CAM.drag;
      pts.delete(e.pointerId);
      if (d && !d.moved && e.type === 'pointerup') pick(e.clientX, e.clientY);
      if (!pts.size) CAM.drag = null;
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        CAM.tZoom = clampZ(CAM.tZoom * (1 + e.deltaY * 0.001));
      },
      { passive: false },
    );
  }
  const clampZ = (z) => Math.max(0.55, Math.min(1.25, z));
  let pr = 1;
  function resize() {
    if (!renderer) return;
    const w = window.innerWidth,
      h = window.innerHeight;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    sky.material.uniforms.aspect.value = aspect;
    // keep the play area's width in view on tall phones; use a normal lens on wide screens
    const vf =
      aspect < 1.15
        ? (2 * Math.atan(Math.tan((HFOV * Math.PI) / 360) / aspect) * 180) / Math.PI
        : 44;
    // shift and widen the picture so the action sits between the top and bottom panels
    const topH = titleMode ? h * 0.3 : $('top').offsetHeight,
      side = $('bottom').offsetTop <= 0 && !titleMode,
      botH = titleMode ? h * 0.3 : side ? 0 : $('bottom').offsetHeight;
    // in the lab the card sits low (or to the right on wide screens) and the phage gets the rest
    if (labMode) {
      const wide = w > h;
      camera.fov = wide
        ? 40
        : Math.min(
            70,
            (2 * Math.atan((Math.tan((14 * Math.PI) / 180) * h) / (h * 0.3)) * 180) / Math.PI,
          );
      camera.setViewOffset(
        w,
        h,
        wide ? Math.round(w * 0.22) : 0,
        wide ? 0 : Math.round(h * 0.335),
        w,
        h,
      );
      camera.updateProjectionMatrix();
      return;
    }
    const fit =
      (2 *
        Math.atan(
          ((7.6 / 2 / CAM.base.distanceTo(CAM.target)) * h) /
            Math.max(120, h - (side ? 0 : topH) - botH),
        ) *
        180) /
      Math.PI;
    // on sideways phones the panels sit on the right, so the action moves to the left side
    const sideFit = side
      ? (2 * Math.atan(((6.6 / CAM.base.distanceTo(CAM.target)) * h) / (w * 0.45)) * 180) / Math.PI
      : 0;
    camera.fov = Math.min(84, Math.max(38, vf, fit, sideFit));
    const centerY = topH + (h - topH - botH) / 2;
    camera.setViewOffset(
      w,
      h,
      side ? Math.round(w * 0.27) : document.body.classList.contains('docked') ? 175 : 0,
      Math.round(h / 2 - centerY),
      w,
      h,
    );
    camera.updateProjectionMatrix();
  }
  function clearGroup(g) {
    while (g.children.length) {
      const o = g.children.pop();
      o.traverse((n) => {
        if (n.material)
          (Array.isArray(n.material) ? n.material : [n.material]).forEach((m) => {
            if (m.dispose && !m._shared) m.dispose();
          });
        if (n.geometry && !Object.values(GEO).includes(n.geometry) && n.type !== 'Sprite')
          n.geometry.dispose();
      });
    }
  }

  // ---------- cells ----------
  function jelly(hue, sat, o = {}) {
    const c = new THREE.Color().setHSL(hue, sat, o.l || 0.6),
      r = new THREE.Color().setHSL(o.rimHue == null ? hue : o.rimHue, 0.9, 0.78);
    return new THREE.ShaderMaterial({
      vertexShader: o.tail ? TAIL_V : CELL_V,
      fragmentShader: CELL_F,
      transparent: true,
      side: o.tail ? THREE.DoubleSide : THREE.FrontSide,
      depthWrite: !o.tail && !o.ghost,
      uniforms: {
        t: U.t,
        ph: { value: rnd(0, 6) },
        wob: { value: o.wob == null ? 0.07 : o.wob },
        col: { value: c },
        rim: { value: r },
        dull: { value: 0 },
        flash: { value: 0 },
        alpha: { value: o.alpha == null ? 0.8 : o.alpha },
      },
    });
  }
  function makeCell(hue, o = {}) {
    const g = new THREE.Group();
    const mat = jelly(hue, 0.78);
    const body = new THREE.Mesh(GEO.sphere, mat);
    body.renderOrder = 2;
    g.add(body);
    const knot = new THREE.Mesh(
      GEO.knot,
      new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(hue, 0.75, 0.24), fog: false }),
    );
    knot.position.set(0, -0.1, -0.15);
    g.add(knot);
    const face = new THREE.Mesh(
      GEO.face,
      new THREE.MeshBasicMaterial({
        map: faceTex('happy'),
        transparent: true,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      }),
    );
    face.position.z = 0.98;
    face.renderOrder = 3;
    g.add(face);
    const gl = glow(0xffd25a, 0, 3.6);
    g.add(gl);
    const badge = new THREE.Sprite(
      new THREE.SpriteMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      }),
    );
    badge.scale.setScalar(0.8);
    badge.position.set(0.78, 0.78, 0.6);
    badge.visible = false;
    badge.renderOrder = 4;
    g.add(badge);
    let tail = null;
    if (o.tail) {
      tail = new THREE.Mesh(GEO.tail, jelly(hue, 0.6, { tail: true, alpha: 0.55 }));
      tail.position.set(0, -0.8, -0.2);
      tail.rotation.z = rnd(-0.5, 0.5);
      g.add(tail);
    }
    if (o.collar) {
      const cm = jelly(hue, 0.5, { alpha: 0.12, wob: 0.02, ghost: true });
      cm.side = THREE.DoubleSide;
      const c = new THREE.Mesh(GEO.collar, cm);
      c.position.y = 0.78;
      c.renderOrder = 1;
      g.add(c);
    }
    g.userData = {
      body,
      mat,
      knot,
      face,
      glow: gl,
      badge,
      badgeGene: null,
      kind: '',
      hue,
      blinkAt: rnd(1, 6),
      tail,
    };
    return g;
  }
  function setCell(g, { kind, badge, lit, dull }, t) {
    const u = g.userData;
    if (t > u.blinkAt + 0.13) u.blinkAt = t + rnd(2, 6);
    const bl = t > u.blinkAt && kind !== 'sick' && kind !== 'sleep';
    const key = kind + bl;
    if (u.kind !== key) {
      u.kind = key;
      u.face.material.map = faceTex(kind, bl);
    }
    if (u.badgeGene !== badge) {
      u.badgeGene = badge;
      u.badge.visible = !!badge;
      if (badge) {
        u.badge.material.map = badgeTex(badge);
        u.badge.material.needsUpdate = true;
      }
    }
    u.glow.material.opacity = lerp(u.glow.material.opacity, lit ? 0.34 : 0, 0.1);
    u.glow.visible = u.glow.material.opacity > 0.004; // an unseen glow still costs a draw call
    const q = u.mat.uniforms;
    q.dull.value = lerp(q.dull.value, dull, 0.08);
    q.flash.value *= 0.9;
  }

  // ---------- environment helpers ----------
  function setCamera(pos, target, hf = 50) {
    CAM.base.copy(pos);
    CAM.target.copy(target);
    HFOV = hf;
    resize();
  }
  function addLights(skyC, ground, int, dir, dirInt, pos) {
    const h = new THREE.HemisphereLight(skyC, ground, int),
      d = new THREE.DirectionalLight(dir, dirInt);
    d.position.set(...pos);
    envGroup.add(h, d);
    return { h, d };
  }
  function terrain(w, d, seg, amp, color, y, freq = 0.25, ca) {
    const geo = new THREE.PlaneGeometry(w, d, seg, seg);
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i);
      p.setY(
        i,
        Math.sin(x * freq) * amp +
          Math.cos(z * freq * 1.3 + 1) * amp * 0.7 +
          Math.sin((x + z) * freq * 2.7) * amp * 0.3 +
          rnd(-0.05, 0.05) * amp,
      );
    }
    geo.computeVertexNormals();
    const mat = std(color, { roughness: 1, flatShading: true });
    if (ca) caustics(mat, ca[0], ca[1]);
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y;
    envGroup.add(m);
    return m;
  }
  function particles(n, box, color, size, op = 0.7) {
    const geo = new THREE.BufferGeometry(),
      a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      a[i * 3] = rnd(box[0], box[1]);
      a[i * 3 + 1] = rnd(box[2], box[3]);
      a[i * 3 + 2] = rnd(box[4], box[5]);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const m = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color,
        size,
        transparent: true,
        opacity: op,
        depthWrite: false,
        map: glowTex(),
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    );
    m.userData.box = box;
    m.frustumCulled = false;
    envGroup.add(m);
    return m;
  }
  function drift(pts, vy, t) {
    const p = pts.geometry.attributes.position,
      b = pts.userData.box;
    for (let i = 0; i < p.count; i++) {
      let y = p.getY(i) + vy * (0.6 + (0.4 * (i % 5)) / 2);
      if (y < b[2]) y = b[3];
      if (y > b[3]) y = b[2];
      p.setY(i, y);
      p.setX(i, p.getX(i) + Math.sin(t + i) * 0.002);
    }
    p.needsUpdate = true;
  }
  function floaters(n, make) {
    const a = [];
    for (let i = 0; i < n; i++) {
      const g = make();
      g.position.set(rnd(-9, 9), rnd(0.8, 7.5), rnd(-4, 2));
      g.userData.v = V3(rnd(-0.006, 0.006), rnd(-0.004, 0.004), rnd(-0.004, 0.004));
      envGroup.add(g);
      a.push(g);
    }
    return {
      a,
      step(left) {
        const k = Math.round(n * left);
        a.forEach((f, i) => {
          const s = lerp(f.scale.x, i < k ? 1 : 0, 0.05);
          f.scale.setScalar(Math.max(0.001, s));
          f.visible = s > 0.02;
          f.position.add(f.userData.v);
          f.rotation.x += 0.01;
          f.rotation.y += 0.013;
          [
            ['x', -9, 9],
            ['y', 0.6, 7.8],
            ['z', -4, 2],
          ].forEach(([q, lo, hi]) => {
            if (f.position[q] < lo || f.position[q] > hi) f.userData.v[q] *= -1;
          });
        });
      },
    };
  }
  function rocks(n, color, zr = [-13, -2], y = -0.4, sz = [0.4, 1.3]) {
    for (let i = 0; i < n; i++) {
      const g = new THREE.DodecahedronGeometry(1, 1),
        p = g.attributes.position;
      const m = new THREE.Mesh(g, std(color, { flatShading: true, roughness: 1 }));
      const s = rnd(...sz);
      m.scale.set(s * rnd(0.8, 1.4), s * rnd(0.6, 1), s);
      m.position.set(rnd(-15, 15), y, rnd(...zr));
      m.rotation.set(0, rnd(0, 6), rnd(-0.3, 0.3));
      envGroup.add(m);
    }
  }
  // One frond, one unit tall, as a single shape: a flat disc with seven pairs of leaves.
  // Drawn as separate parts, the fronds alone took 195 draw calls per frame.
  function frondGeo() {
    const at = new THREE.Object3D(),
      pos = [],
      nor = [],
      ix = [];
    const put = (geo) => {
      at.updateMatrix();
      const g = geo.clone().applyMatrix4(at.matrix),
        base = pos.length / 3;
      pos.push(...g.attributes.position.array);
      nor.push(...g.attributes.normal.array);
      for (const i of g.index.array) ix.push(base + i);
    };
    at.scale.set(0.24, 0.5, 1);
    at.position.y = 0.55;
    put(new THREE.CircleGeometry(1, 24));
    for (let k = 0; k < 7; k++)
      for (const s of [-1, 1]) {
        at.scale.set(0.13 * (1 - Math.abs(k - 3) * 0.14), 0.03, 0.04);
        at.position.set(s * 0.1, 0.25 + k * 0.095, 0.03);
        at.rotation.z = s * 0.6;
        put(GEO.sphereLo);
      }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    out.setIndex(ix);
    return out;
  }
  // dark shapes close to the lens give depth and fill the bottom of tall screens
  function foreground(color, kind) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      fog: false,
      transparent: true,
      opacity: 0.9,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (const sx of [-1, 1])
      for (let i = 0; i < 4; i++) {
        if (kind === 'weed') {
          // a tapering, bent ribbon
          const x = sx * (3.6 + i * 1.25),
            H = rnd(3.2, 5.2) + i * 0.7,
            lean = rnd(-0.5, 0.2) * sx,
            N = 14,
            v = [],
            ix = [];
          for (let k = 0; k <= N; k++) {
            const u = k / N,
              w = 0.24 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.14)) + 0.01,
              cx = x + lean * u * u * 2 + Math.sin(u * 5 + i) * 0.22 * u,
              y = -5 + u * H;
            v.push(cx - w, y, 7 - i * 0.5, cx + w, y, 7 - i * 0.5);
            if (k < N) {
              const a = k * 2;
              ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
            }
          }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
          g.setIndex(ix);
          const m = new THREE.Mesh(g, mat);
          m.renderOrder = 1;
          envGroup.add(m);
        } else {
          const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat);
          m.scale.set(rnd(1, 1.8), rnd(0.6, 1.4), 1);
          m.position.set(sx * (4 + i * 1.3), -2, 7 - i * 0.4);
          m.rotation.z = rnd(0, 3);
          m.renderOrder = 1;
          envGroup.add(m);
        }
      }
  }

  const ENV = {
    soup() {
      setSky('#63d3e6', '#1a7ba6', '#06304c', {
        rays: 0.42,
        rayCol: '#c9fbff',
        horizon: 0.42,
        tint: '#0b3f5e',
      });
      scene.fog = new THREE.FogExp2('#12607f', 0.034);
      addLights('#bff4ff', '#0a3a50', 0.75, '#e8fbff', 0.7, [2, 12, 5]);
      terrain(90, 60, 80, 0.5, '#1c6276', -0.6, 0.25, ['#8ff3ff', 0.5]);
      rocks(12, '#1d4b58');
      foreground('#04202f', 'weed');
      const fm = std('#ffcf4a', {
        emissive: '#ffa81a',
        emissiveIntensity: 1,
        roughness: 0.3,
        flatShading: true,
      });
      fm._shared = true;
      const food = floaters(40, () => {
        const g = new THREE.Group();
        g.add(new THREE.Mesh(GEO.ico, fm), glow(0xffc13a, 0.5, 0.85));
        return g;
      });
      const snow = particles(220, [-16, 16, -1, 14, -12, 6], '#cdf3ff', 0.1, 0.5);
      envStep = (t, l) => {
        food.step(1 - l);
        drift(snow, -0.006, t);
      };
      envUpdate = (t, l) => {
        sky.material.uniforms.mixT.value = l * 0.65;
      };
    },
    swap() {
      setSky('#2a0f1c', '#5a1c1f', '#120509', {
        horizon: 0.36,
        rays: 0.1,
        rayCol: '#ff7a3a',
        tint: '#8c2c14',
      });
      scene.fog = new THREE.FogExp2('#2a0f14', 0.045);
      const L = addLights('#ff9a7a', '#1c0608', 0.5, '#ffb08a', 0.5, [-3, 10, 6]);
      terrain(90, 60, 70, 0.6, '#3a1a1a', -0.6, 0.35, ['#ff5a1c', 0.55]);
      rocks(9, '#2b1212');
      foreground('#0c0406', 'rock');
      const vents = [];
      [
        [-5.5, -1.8, 5.2, 1.1],
        [5.2, -2.6, 4.4, 1.2],
        [-1, -8, 7, 1.4],
        [11, -7, 6, 1.3],
        [-12, -6, 5, 1.1],
      ].forEach(([x, z, h, r]) => {
        const geo = new THREE.CylinderGeometry(r * 0.4, r * 1.15, h, 16, 14),
          p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const a = Math.atan2(p.getZ(i), p.getX(i)),
            k = 1 + Math.sin(a * 5 + p.getY(i) * 2) * 0.1 + Math.sin(p.getY(i) * 4) * 0.07;
          p.setX(i, p.getX(i) * k);
          p.setZ(i, p.getZ(i) * k);
        }
        geo.computeVertexNormals();
        const m = new THREE.Mesh(
          geo,
          std('#3a1c18', {
            roughness: 0.95,
            flatShading: true,
            emissive: '#4a1002',
            emissiveIntensity: 0.35,
          }),
        );
        m.position.set(x, h / 2 - 0.6, z);
        const lava = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 0.3, r * 0.3, 0.14, 12),
          new THREE.MeshBasicMaterial({ color: '#ffb04a', toneMapped: false }),
        );
        lava.position.set(x, h - 0.55, z);
        const gl = glow(0xff6a1c, 0.7, 4);
        gl.position.set(x, h - 0.4, z);
        const pl = new THREE.PointLight('#ff6a1c', 1.4, 14, 2);
        pl.position.set(x, h, z);
        envGroup.add(m, lava, gl, pl);
        vents.push({ pl, gl, top: V3(x, h - 0.4, z), m });
      });
      const smk = [],
        heat = particles(150, [-14, 14, -0.5, 10, -10, 5], '#ff9a5a', 0.13, 0.6);
      envStep = (t, l) => {
        if (Math.random() < 0.3 && smk.length < 70) {
          const v = vents[Math.floor(Math.random() * vents.length)];
          const s = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: smokeTex(),
              color: '#5a3035',
              transparent: true,
              opacity: 0.5,
              depthWrite: false,
            }),
          );
          s.position.copy(v.top);
          s.scale.setScalar(0.8);
          s.userData = { v: V3(rnd(-0.01, 0.01), rnd(0.03, 0.05), rnd(-0.01, 0.01)), life: 0 };
          envGroup.add(s);
          smk.push(s);
        }
        for (let i = smk.length - 1; i >= 0; i--) {
          const s = smk[i];
          s.position.add(s.userData.v);
          s.userData.life++;
          s.scale.multiplyScalar(1.011);
          s.material.opacity = Math.max(0, 0.5 - s.userData.life / 280);
          if (s.userData.life > 140 * 1.0 && s.material.opacity <= 0) {
            envGroup.remove(s);
            s.material.dispose();
            smk.splice(i, 1);
          }
        }
        drift(heat, 0.012 + l * 0.025, t);
      };
      envUpdate = (t, l) => {
        vents.forEach((v, i) => {
          v.pl.intensity = 1.2 + l * 2.6 + Math.sin(t * 6 + i) * 0.2;
          v.gl.scale.setScalar(3.2 + l * 3 + Math.sin(t * 5 + i) * 0.2);
          v.m.material.emissiveIntensity = 0.35 + l * 0.9;
        });
        sky.material.uniforms.mixT.value = l * 0.85;
        L.h.intensity = 0.5 + l * 0.4;
      };
    },
    nitro() {
      setSky('#c9f0e4', '#4fa3a8', '#123f4a', {
        horizon: 0.45,
        rays: 0.35,
        rayCol: '#f4ffdc',
        tint: '#6b7f63',
      });
      scene.fog = new THREE.FogExp2('#3f8a90', 0.032);
      addLights('#e8ffff', '#1d4a48', 0.7, '#fffbe0', 0.65, [3, 12, 4]);
      terrain(90, 60, 70, 0.32, '#8f8258', -0.6, 0.2, ['#f0ffd0', 0.4]);
      foreground('#0b2c30', 'weed');
      strom(['#5f7f5f', '#6c8a62', '#557658']);
      const nm = std('#d5f6ff', { emissive: '#5fc6e4', emissiveIntensity: 0.6, roughness: 0.3 });
      nm._shared = true;
      const n2 = floaters(34, () => {
        const g = new THREE.Group();
        for (const x of [-0.11, 0.11]) {
          const a = new THREE.Mesh(GEO.sphereLo, nm);
          a.scale.setScalar(0.13);
          a.position.x = x;
          g.add(a);
        }
        g.add(glow(0x8fe6ff, 0.3, 0.7));
        return g;
      });
      const bub = particles(70, [-14, 14, -0.5, 14, -10, 4], '#ffffff', 0.18, 0.5);
      envStep = (t, l) => {
        n2.step(1 - l);
        drift(bub, 0.03, t);
      };
      envUpdate = (t, l) => {
        sky.material.uniforms.mixT.value = l * 0.75;
      };
    },
    oxygen() {
      setSky('#f0c27a', '#b8703c', '#3a2018', {
        horizon: 0.5,
        rays: 0.4,
        rayCol: '#fff0c0',
        tint: '#4fb4d8',
      });
      scene.fog = new THREE.FogExp2('#8a5230', 0.034);
      const L = addLights('#ffe6c0', '#4a2412', 0.75, '#fff4d8', 0.7, [3, 12, 4]);
      terrain(90, 60, 70, 0.35, '#8a4a2a', -0.6, 0.22, ['#ffe0a0', 0.4]);
      foreground('#241009', 'rock');
      strom(['#3f7a5c', '#4b8a5a', '#3a6d58']);
      // banded iron: the rust that oxygen left behind
      for (let i = 0; i < 5; i++) {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(34, 0.42, 3),
          std(i % 2 ? '#7c2f1c' : '#4a4448', { roughness: 1 }),
        );
        m.position.set(0, -0.2 + i * 0.42, -15 - i * 0.5);
        envGroup.add(m);
      }
      const bub = particles(220, [-14, 14, -0.5, 14, -10, 5], '#d9fbff', 0.26, 0.1),
        dust = particles(120, [-14, 14, -0.5, 12, -10, 5], '#ff9a5a', 0.1, 0.6);
      const fa = new THREE.Color('#8a5230'),
        fb = new THREE.Color('#3a93b5');
      let pulse = 0,
        seen = 0;
      envStep = (t, l) => {
        if (l > seen) {
          pulse = 1;
        }
        seen = l;
        pulse *= 0.985;
        drift(bub, 0.03 + pulse * 0.12, t);
        drift(dust, -0.01, t);
      };
      envUpdate = (t, l) => {
        const k = sky.material.uniforms.mixT;
        k.value = lerp(k.value, l * 0.95, 0.03);
        scene.fog.color.lerpColors(fa, fb, k.value);
        bub.material.opacity = 0.12 + l * 0.5 + pulse * 0.3;
        dust.material.opacity = 0.6 * (1 - l);
      };
    },
    merger() {
      setSky('#7fb6e8', '#3a5fa8', '#141c4a', {
        horizon: 0.45,
        rays: 0.32,
        rayCol: '#ffe2f2',
        tint: '#5a3f8c',
      });
      scene.fog = new THREE.FogExp2('#35539a', 0.032);
      addLights('#dfe8ff', '#2a2058', 0.75, '#fff0fa', 0.7, [2, 12, 6]);
      terrain(90, 60, 70, 0.45, '#4a4a8c', -0.6, 0.22, ['#c9b8ff', 0.4]);
      rocks(10, '#3a3a70');
      foreground('#0c0f2c', 'weed');
      const o2 = particles(160, [-14, 14, -0.5, 14, -10, 5], '#bfe9ff', 0.2, 0.3),
        snow = particles(120, [-14, 14, -1, 14, -12, 6], '#ffd9ee', 0.1, 0.5);
      envStep = (t, l) => {
        drift(o2, 0.02 + l * 0.03, t);
        drift(snow, -0.006, t);
      };
      envUpdate = (t, l) => {
        o2.material.opacity = 0.2 + l * 0.6;
        sky.material.uniforms.mixT.value = l * 0.4;
      };
    },
    together() {
      setSky('#5fd0b8', '#1f7a8c', '#0a2338', {
        horizon: 0.45,
        rays: 0.34,
        rayCol: '#eaffd0',
        tint: '#5a2350',
      });
      scene.fog = new THREE.FogExp2('#1c6676', 0.034);
      addLights('#d8fff2', '#103848', 0.75, '#fbffe0', 0.7, [2, 12, 6]);
      terrain(90, 60, 70, 0.5, '#2c6a68', -0.6, 0.24, ['#b8ffe0', 0.45]);
      rocks(9, '#235356');
      foreground('#051c26', 'weed');
      // soft fern-like fronds of the Ediacaran sea floor
      const shape = frondGeo();
      for (let i = 0; i < 13; i++) {
        const h = rnd(1.4, 3.4),
          m = std(pick3(['#c77a9a', '#d9a066', '#9a7ac0']), {
            roughness: 0.8,
            side: THREE.DoubleSide,
          }),
          f = new THREE.Mesh(shape, m);
        f.scale.set(h, h, 1);
        f.position.set(rnd(-13, 13), -0.5, rnd(-10, -3.2));
        f.userData.p = rnd(0, 6);
        envGroup.add(f);
        fronds.push(f);
      }
      const snow = particles(220, [-16, 16, -1, 14, -12, 6], '#e4fff0', 0.1, 0.5);
      envStep = (t) => drift(snow, -0.005, t);
      envUpdate = (t, l) => {
        sky.material.uniforms.mixT.value = l * 0.6;
        fronds.forEach((f) => (f.rotation.z = Math.sin(t * 0.8 + f.userData.p) * 0.07));
      };
    },
    land() {
      setSky('#3f86d8', '#f7c98c', '#e8b27a', { horizon: 0.56, rays: 0.0, tint: '#ffb46a' });
      scene.fog = new THREE.Fog('#e6bd92', 30, 80);
      const L = addLights('#ffeccc', '#5a3d22', 0.6, '#fff1c8', 0.55, [6, 10, 8]);
      [
        [-14, -26, 10, '#8d7f98'],
        [8, -30, 14, '#7f7494'],
        [22, -24, 9, '#93849c'],
        [-2, -20, 7, '#a58c74'],
      ].forEach(([x, z, r, c]) => {
        const h = new THREE.Mesh(GEO.sphere, std(c, { roughness: 1 }));
        h.scale.set(r * 1.6, r * 0.55, r);
        h.position.set(x, -1, z);
        envGroup.add(h);
      });
      const side = std('#3a2716'),
        mats = [
          side,
          side,
          std('#8a6a42', { roughness: 1 }),
          side,
          new THREE.MeshBasicMaterial({ map: soilTex(), fog: false, toneMapped: false }),
          side,
        ];
      const slab = new THREE.Mesh(new THREE.BoxGeometry(40, 13, 12), mats);
      slab.position.set(0, -6.5, -1.9);
      envGroup.add(slab);
      const top = terrain(40, 12, 60, 0.07, '#97794c', 0.03, 0.6);
      top.position.z = -1.95;
      for (let i = 0; i < 46; i++) {
        const m = new THREE.Mesh(
          GEO.sphereLo,
          std(pick3(['#6d8a3c', '#7f9a45', '#59772f']), { roughness: 1 }),
        );
        const s = rnd(0.08, 0.3);
        m.scale.set(s * 1.6, s * 0.5, s);
        m.position.set(rnd(-13, 13), 0.1, rnd(-6, 3.8));
        envGroup.add(m);
      }
      const pond = new THREE.Mesh(
        new THREE.CircleGeometry(3.4, 36),
        new THREE.MeshStandardMaterial({ color: '#3f86b5', roughness: 0.12, metalness: 0.3 }),
      );
      pond.rotation.x = -Math.PI / 2;
      pond.scale.y = 0.55;
      pond.position.set(-7, 0.16, -5.5);
      envGroup.add(pond);
      const sp = V3(5, 11.5, -20),
        sun = new THREE.Mesh(
          GEO.sphere,
          new THREE.MeshBasicMaterial({ color: '#fffbe2', fog: false, toneMapped: false }),
        );
      sun.position.copy(sp);
      const sg = glow(0xffd98a, 0.6, 12);
      sg.position.copy(sp).add(V3(0, 0, -1));
      envGroup.add(sg, sun);
      const beams = [];
      for (let i = 0; i < 7; i++) {
        const dir = V3(-9 + i * 3, 0, rnd(-1, 1)).sub(sp),
          len = dir.length();
        const m = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.5, len, 10, 1, true),
          new THREE.MeshBasicMaterial({
            color: '#b06cff',
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
            fog: false,
          }),
        );
        m.position.copy(sp).addScaledVector(dir, 0.5);
        m.quaternion.setFromUnitVectors(V3(0, -1, 0), dir.normalize());
        envGroup.add(m);
        beams.push(m);
      }
      const dust = particles(90, [-14, 14, 0, 10, -8, 4], '#fff1c8', 0.09, 0.4);
      envStep = (t) => drift(dust, 0.002, t);
      envUpdate = (t, l) => {
        sun.scale.setScalar(1.5 + l * 0.8);
        sg.scale.setScalar(10 + l * 10);
        L.d.intensity = 0.5 + l * 0.35;
        beams.forEach(
          (b, i) => (b.material.opacity = (0.01 + l * 0.075) * (0.75 + 0.25 * Math.sin(t * 2 + i))),
        );
        sky.material.uniforms.mixT.value = l * 0.45;
      };
    },
    today() {
      setSky('#e88a9a', '#b84a68', '#4a1230', {
        horizon: 0.5,
        rays: 0.16,
        rayCol: '#ffd0d8',
        tint: '#7f9ad0',
      });
      scene.fog = new THREE.FogExp2('#b04a66', 0.038);
      addLights('#ffe0e6', '#6a1c38', 0.7, '#ffe9ec', 0.6, [2, 10, 8]);
      const cnt = 34 * 16 + 30 * 9,
        inst = new THREE.InstancedMesh(
          new THREE.SphereGeometry(1, 18, 12),
          std('#d9748a', { roughness: 0.5, emissive: '#5a1530', emissiveIntensity: 0.3 }),
          cnt,
        ),
        m4 = new THREE.Matrix4(),
        q = new THREE.Quaternion();
      let k = 0;
      for (let i = 0; i < 34; i++)
        for (let j = 0; j < 16; j++) {
          const s = rnd(0.75, 0.98);
          m4.compose(
            V3(-17 + i + (j % 2) * 0.5, -0.9, -9 + j),
            q,
            V3(s * 0.58, s * 0.45, s * 0.58),
          );
          inst.setMatrixAt(k++, m4);
        }
      for (let i = 0; i < 30; i++)
        for (let j = 0; j < 9; j++) {
          const s = rnd(0.75, 0.98);
          m4.compose(
            V3(-15 + i + (j % 2) * 0.5, j * 1.05, -8.6),
            q,
            V3(s * 0.58, s * 0.58, s * 0.4),
          );
          inst.setMatrixAt(k++, m4);
        }
      envGroup.add(inst);
      const g1 = new THREE.TorusGeometry(0.32, 0.2, 12, 24),
        rm = std('#d2203f', { roughness: 0.4, emissive: '#6a0818', emissiveIntensity: 0.4 });
      rm._shared = true;
      const rb = [];
      for (let i = 0; i < 14; i++) {
        const r = new THREE.Group(),
          c = new THREE.Mesh(GEO.sphere, rm);
        c.scale.set(0.34, 0.34, 0.08);
        r.add(new THREE.Mesh(g1, rm), c);
        r.position.set(rnd(-14, 14), rnd(0.5, 8), rnd(-6, -2));
        r.rotation.set(rnd(0, 3), rnd(0, 3), 0);
        r.userData.v = rnd(0.008, 0.02);
        envGroup.add(r);
        rb.push(r);
      }
      const med = particles(160, [-14, 14, -0.5, 12, -8, 5], '#ffffff', 0.2, 0);
      let haze = 0,
        seen = 0;
      envStep = (t, l) => {
        if (l > seen) haze = 1;
        seen = l;
        haze *= 0.992;
        rb.forEach((r) => {
          r.position.x += r.userData.v;
          r.rotation.x += 0.004;
          r.rotation.y += 0.006;
          if (r.position.x > 15) r.position.x = -15;
        });
        drift(med, -0.02, t);
      };
      envUpdate = () => {
        med.material.opacity = haze * 0.8;
        sky.material.uniforms.mixT.value = haze * 0.7;
      };
    },
  };
  let fronds = [];
  const pick3 = (a) => a[Math.floor(Math.random() * a.length)];
  function strom(cols) {
    [
      [-7, -3, 2.4, 2],
      [-2.5, -7, 1.8, 1.6],
      [6.6, -4, 2.8, 2.5],
      [12, -8, 2.4, 2],
      [-12, -8, 3, 2.4],
      [3, -10, 2, 1.5],
    ].forEach(([x, z, w, h], n) => {
      const g = new THREE.Group();
      for (let k = 0; k < 6; k++) {
        const r = w * Math.sqrt(1 - (k / 6.4) ** 2);
        const m = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 0.95, r, h / 6, 26),
          std(cols[(k + n) % cols.length], { roughness: 1 }),
        );
        m.position.y = (h * k) / 6;
        m.rotation.y = k;
        g.add(m);
      }
      const cap = new THREE.Mesh(GEO.sphere, std(cols[0], { roughness: 1 }));
      cap.scale.set(w * 0.42, h * 0.13, w * 0.42);
      cap.position.y = h * 0.92;
      g.add(cap);
      g.position.set(x, -0.55, z);
      envGroup.add(g);
    });
  }

  // ---------- hosts: big cells (the merger) and first land plants ----------
  function makeHost() {
    const g = new THREE.Group(),
      mat = jelly(0.86, 0.55, { wob: 0.13, alpha: 0.42, rimHue: 0.92, l: 0.6 });
    const body = new THREE.Mesh(GEO.sphere, mat);
    body.renderOrder = 2;
    g.add(body);
    const nuc = new THREE.Mesh(
      GEO.knot,
      new THREE.MeshBasicMaterial({ color: '#4a1a5c', fog: false }),
    );
    nuc.scale.setScalar(0.95);
    nuc.position.set(0, -0.05, -0.35);
    g.add(nuc);
    const face = new THREE.Mesh(
      GEO.face,
      new THREE.MeshBasicMaterial({
        map: faceTex('happy'),
        transparent: true,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      }),
    );
    face.scale.setScalar(0.62);
    face.position.set(0, 0.28, 0.99);
    face.renderOrder = 3;
    g.add(face);
    const mito = [];
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Group(),
        b = new THREE.Mesh(
          GEO.sphereLo,
          new THREE.MeshBasicMaterial({ color: '#ff9a4a', fog: false, toneMapped: false }),
        );
      b.scale.set(0.2, 0.12, 0.12);
      m.add(b, glow(0xff8a2a, 0.55, 0.75));
      m.visible = false;
      g.add(m);
      mito.push(m);
    }
    g.userData = { mat, face, mito, has: false, k: 0, kind: '' };
    return g;
  }
  function setHost(g, has, burn, t, dying) {
    const u = g.userData;
    u.k = lerp(u.k, has ? 1 : 0, 0.03);
    u.mito.forEach((m, i) => {
      m.visible = u.k > 0.05;
      const a = t * 0.5 + i * 1.26;
      m.position.set(Math.cos(a) * 0.6, -0.32 + Math.sin(a * 1.3) * 0.18, 0.5 + Math.sin(a) * 0.25);
      m.rotation.z = a;
      m.scale.setScalar(u.k);
    });
    const kind = has ? 'proud' : dying ? 'sick' : burn > 0.35 ? 'worry' : 'happy';
    if (u.kind !== kind) {
      u.kind = kind;
      u.face.material.map = faceTex(kind);
    }
    u.mat.uniforms.dull.value = lerp(u.mat.uniforms.dull.value, has ? 0 : burn * 0.8, 0.05);
  }
  function makePlant() {
    const g = new THREE.Group(),
      stemMat = std('#3e9a4c', { roughness: 0.7 }),
      tips = [];
    const branch = (p0, dir, len, d) => {
      const p1 = p0.clone().addScaledVector(dir, len),
        mid = p0
          .clone()
          .lerp(p1, 0.5)
          .add(V3(rnd(-0.08, 0.08), 0, rnd(-0.08, 0.08)));
      g.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.QuadraticBezierCurve3(p0, mid, p1),
            8,
            d === 0 ? 0.1 : 0.065,
            7,
            false,
          ),
          stemMat,
        ),
      );
      if (d < 2)
        for (const s of [-1, 1])
          branch(
            p1,
            dir
              .clone()
              .applyAxisAngle(V3(0, 0, 1), s * 0.42)
              .applyAxisAngle(V3(0, 1, 0), rnd(-0.6, 0.6))
              .normalize(),
            len * 0.7,
            d + 1,
          );
      else {
        const sp = new THREE.Mesh(GEO.sphereLo, std('#7a9a3a', { roughness: 0.5 }));
        sp.scale.set(0.14, 0.2, 0.14);
        sp.position.copy(p1).add(V3(0, 0.12, 0));
        const gl = glow(0xff6fb5, 0, 0.95);
        gl.position.copy(sp.position);
        g.add(sp, gl);
        tips.push({ sp, gl });
      }
    };
    branch(V3(0, 0, 0), V3(0, 1, 0), 1.45, 0);
    g.userData = { stemMat, tips, burn: 0 };
    return g;
  }
  const cHSL = new THREE.Color();
  function setPlant(g, has, burn) {
    const u = g.userData;
    u.burn = lerp(u.burn, burn, 0.06);
    cHSL.setHSL(lerp(0.34, 0.08, u.burn), lerp(0.55, 0.45, u.burn), lerp(0.36, 0.28, u.burn));
    u.stemMat.color.copy(cHSL);
    u.tips.forEach(({ sp, gl }) => {
      if (has) {
        sp.material.color.set('#ff5fae');
        sp.material.emissive.set('#ff3c9a');
        sp.material.emissiveIntensity = 0.45;
        gl.material.opacity = lerp(gl.material.opacity, 0.38, 0.05);
      } else {
        sp.material.color.copy(cHSL).offsetHSL(0.04, 0, 0.08);
        gl.material.opacity = 0;
      }
    });
    g.rotation.z = lerp(g.rotation.z, u.burn * 0.35 * (u.side || 1), 0.05);
  }
  // ---------- the grazer that hunts single cells ----------
  function makePredator() {
    const g = new THREE.Group(),
      mat = jelly(0.93, 0.6, { wob: 0.05, alpha: 0.72, l: 0.5, rimHue: 0.02 });
    const b = new THREE.Mesh(GEO.sphere, mat);
    b.scale.set(1.75, 0.95, 0.95);
    b.renderOrder = 2;
    g.add(b);
    const mouth = new THREE.Mesh(
      GEO.sphere,
      new THREE.MeshBasicMaterial({ color: '#2a0618', fog: false }),
    );
    mouth.scale.set(0.42, 0.44, 0.5);
    mouth.position.set(1.42, -0.1, 0.2);
    g.add(mouth);
    const cil = new THREE.Group();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2,
        c = new THREE.Mesh(GEO.cone, new THREE.MeshBasicMaterial({ color: '#ffc2dc', fog: false }));
      c.scale.set(0.8, 1.7, 0.8);
      c.position.set(1.62, -0.1 + Math.sin(a) * 0.52, 0.2 + Math.cos(a) * 0.52);
      c.rotation.z = -1.1;
      cil.add(c);
    }
    g.add(cil);
    for (const z of [0.55, 0.95]) {
      const w = new THREE.Mesh(
        GEO.sphereLo,
        new THREE.MeshBasicMaterial({ color: '#fff', fog: false, toneMapped: false }),
      );
      w.scale.setScalar(0.19);
      w.position.set(0.85 + (z > 0.6 ? 0.0 : 0.42), 0.5, z * 0.8 + 0.1);
      const p = new THREE.Mesh(
        GEO.sphereLo,
        new THREE.MeshBasicMaterial({ color: '#1a0614', fog: false }),
      );
      p.scale.setScalar(0.1);
      p.position.copy(w.position).add(V3(0.07, -0.02, 0.14));
      g.add(w, p);
    }
    const t1 = new THREE.Mesh(GEO.tail, jelly(0.93, 0.6, { tail: true, alpha: 0.6 }));
    t1.scale.set(2, 1, 2);
    t1.rotation.z = -Math.PI / 2;
    t1.position.x = -1.6;
    g.add(t1);
    g.scale.setScalar(0.95);
    g.userData = { cil, a: 0, lunge: 0, dir: 1 };
    return g;
  }

  // ---------- fx ----------
  function addFx(o) {
    fxGroup.add(o.obj);
    fx.push(o);
  }
  function burstAt(pos, color, n = 10) {
    for (let k = 0; k < n; k++) {
      const m = new THREE.Mesh(
        GEO.sphereLo,
        new THREE.MeshBasicMaterial({ color, transparent: true, fog: false }),
      );
      const s = rnd(0.05, 0.13);
      m.scale.setScalar(s);
      m.position.copy(pos);
      const v = V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(0.03, 0.08));
      addFx({
        obj: m,
        life: 0,
        max: 45,
        upd: (o) => {
          m.position.add(v);
          v.multiplyScalar(0.95);
          v.y += 0.0008;
          m.material.opacity = 1 - o.life / o.max;
        },
      });
    }
  }
  function ringAt(pos, color) {
    const m = new THREE.Mesh(
      GEO.ring,
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    m.position.copy(pos);
    addFx({
      obj: m,
      life: 0,
      max: 38,
      upd: (o) => {
        m.quaternion.copy(camera.quaternion);
        m.scale.setScalar(0.4 + o.life * 0.05);
        m.material.opacity = 1 - o.life / o.max;
      },
    });
    for (let k = 0; k < 12; k++) {
      const s = glow(new THREE.Color(color), 1, 0.32);
      s.position.copy(pos);
      const v = V3(rnd(-1, 1), rnd(-1, 1), rnd(-0.5, 0.5)).normalize().multiplyScalar(0.07);
      addFx({
        obj: s,
        life: 0,
        max: 34,
        upd: (o) => {
          s.position.add(v);
          v.multiplyScalar(0.93);
          s.material.opacity = 1 - o.life / o.max;
        },
      });
    }
  }
  function labelAt(pos, gene) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: labelTex(gene),
        transparent: true,
        depthTest: false,
        fog: false,
        toneMapped: false,
      }),
    );
    s.scale.set(2.9, 0.65, 1);
    s.position.copy(pos).add(V3(0.3, 1, 0));
    s.renderOrder = 10;
    addFx({
      obj: s,
      life: 0,
      max: 100,
      upd: (o) => {
        s.position.y += 0.008;
        s.material.opacity = o.life < 70 ? 1 : 1 - (o.life - 70) / 30;
      },
    });
  }
  function plasmidFly(from, to, gene, land) {
    const g = new THREE.Group(),
      m = new THREE.Mesh(
        GEO.plasmid,
        new THREE.MeshBasicMaterial({ color: GCOL[gene], fog: false, toneMapped: false }),
      );
    g.add(m, glow(new THREE.Color(GCOL[gene]), 0.8, 1.3));
    g.position.copy(from);
    const curve = new THREE.QuadraticBezierCurve3(
      from.clone(),
      from
        .clone()
        .lerp(to, 0.5)
        .add(V3(0, 2.2, 0)),
      to.clone(),
    );
    addFx({
      obj: g,
      life: -Math.floor(rnd(0, 18)),
      max: 50,
      upd: (o) => {
        g.visible = o.life > 0;
        const k = Math.max(0, o.life) / o.max,
          e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        g.position.copy(curve.getPoint(e));
        m.rotation.x += 0.15;
        m.rotation.y += 0.1;
        if (o.life === o.max - 1) {
          ringAt(to, GCOL[gene]);
          land && land();
        }
      },
    });
  }
  function virusFly(to) {
    const g = new THREE.Group(),
      b = new THREE.Mesh(
        GEO.ico,
        std('#b45cf0', {
          emissive: '#6a1ca8',
          emissiveIntensity: 0.8,
          flatShading: true,
          fog: false,
        }),
      );
    b.scale.setScalar(1.9);
    g.add(b, glow(0xa64be0, 0.5, 1.4));
    for (let k = 0; k < 6; k++) {
      const c = new THREE.Mesh(GEO.cone, std('#d9a3ff', { fog: false })),
        a = k * 1.05;
      c.position.set(Math.cos(a) * 0.2, -0.3, Math.sin(a) * 0.2);
      c.rotation.set(Math.PI + Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
      g.add(c);
    }
    const from = V3(Math.random() < 0.5 ? -9 : 9, to.y + rnd(-1, 1), to.z);
    addFx({
      obj: g,
      life: 0,
      max: 90,
      upd: (o) => {
        g.position.lerpVectors(from, to, Math.min(1, o.life / 45));
        g.rotation.y += 0.06;
        if (o.life > 60) g.scale.setScalar(1 - (o.life - 60) / 30);
      },
    });
  }
  function pillDrop() {
    const g = new THREE.Group(),
      cy = new THREE.CylinderGeometry(0.18, 0.18, 0.36, 14);
    [
      ['#ffffff', 0.18],
      ['#ff4d66', -0.18],
    ].forEach(([c, y]) => {
      const m = std(c, { roughness: 0.3, fog: false }),
        a = new THREE.Mesh(cy, m),
        s = new THREE.Mesh(GEO.sphereLo, m);
      a.position.y = y;
      s.scale.setScalar(0.18);
      s.position.y = y * 2;
      g.add(a, s);
    });
    const land = rnd(1, 4),
      v = rnd(0.12, 0.18);
    g.position.set(rnd(-6, 6), rnd(10, 14), rnd(-2, 2));
    g.rotation.set(rnd(0, 3), 0, rnd(0, 3));
    addFx({
      obj: g,
      life: 0,
      max: 400,
      upd: (o) => {
        g.position.y -= v;
        g.rotation.x += 0.05;
        g.rotation.z += 0.04;
        if (g.position.y < land) {
          o.life = o.max;
          cloudAt(g.position.clone());
        }
      },
    });
  }
  function cloudAt(pos, col = '#ffffff') {
    const s = glow(new THREE.Color(col), 0.5, 0.5);
    s.position.copy(pos);
    addFx({
      obj: s,
      life: 0,
      max: 90,
      upd: (o) => {
        s.scale.setScalar(0.5 + o.life * 0.07);
        s.material.opacity = 0.5 * (1 - o.life / o.max);
      },
    });
  }
  function meteor() {
    const g = new THREE.Group(),
      r = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.5, 0),
        new THREE.MeshBasicMaterial({ color: '#ffcf8a', fog: false, toneMapped: false }),
      );
    g.add(r, glow(0xff8a2a, 1, 5));
    const a = V3(12, 15, -10),
      b = V3(-3, -0.5, -6);
    addFx({
      obj: g,
      life: 0,
      max: 42,
      upd: (o) => {
        g.position.lerpVectors(a, b, o.life / o.max);
        cloudAt(g.position.clone(), '#ff9a4a');
        if (o.life === o.max - 1) {
          if (!calm) shake = 1.4;
          for (let i = 0; i < 5; i++)
            cloudAt(b.clone().add(V3(rnd(-1, 1), rnd(0, 1), 0)), '#ffd08a');
          burstAt(b, '#ffb46a', 22);
        }
      },
    });
  }

  // ---------- era build / sync ----------
  // The scientist's model organism: a tailed phage standing on a bacterium.
  function makePhage(col = '#8f6bff') {
    const g = new THREE.Group(),
      shell = std(col, {
        roughness: 0.25,
        metalness: 0.15,
        flatShading: true,
        emissive: col,
        emissiveIntensity: 0.28,
        transparent: true,
        opacity: 0.82,
        fog: false,
      }),
      dark = std('#d9ccff', {
        roughness: 0.35,
        emissive: '#6a4fd0',
        emissiveIntensity: 0.35,
        fog: false,
      });
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.92, 0), shell);
    head.scale.y = 1.22;
    head.position.y = 3.15;
    head.renderOrder = 3;
    const dna = new THREE.Mesh(
      GEO.knot,
      new THREE.MeshBasicMaterial({ color: '#ffcf5a', fog: false, toneMapped: false }),
    );
    dna.scale.setScalar(1.35);
    dna.position.y = 3.15;
    const tail = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 14), dark);
      r.position.y = 0.95 + i * 0.14;
      tail.add(r);
    }
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.5, 10), dark);
    core.position.y = 1.5;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 16), dark);
    collar.position.y = 2.2;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.16, 6), dark);
    plate.position.y = 0.82;
    g.add(head, dna, tail, core, collar, plate);
    const rod = (a, b, r) => {
      const d = b.clone().sub(a),
        m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), dark);
      m.position.copy(a).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
      return m;
    };
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + 0.3,
        c = Math.cos(a),
        q = Math.sin(a),
        knee = V3(c * 1.25, 1.75, q * 1.25);
      g.add(
        rod(V3(c * 0.35, 0.85, q * 0.35), knee, 0.05),
        rod(knee, V3(c * 1.75, 0.05, q * 1.75), 0.045),
      );
    }
    g.userData = { head, dna, tail };
    return g;
  }
  function lab() {
    S = { ch: 0, gen: 0, cells: [], hosts: [] };
    eraToken++;
    titleMode = true;
    labMode = true;
    clearGroup(envGroup);
    clearGroup(actorGroup);
    clearGroup(fxGroup);
    fx = [];
    sprites = new Map();
    neighbors = [];
    predator = null;
    fronds = [];
    sheltered = 0;
    lvlNow = 0;
    shake = 0;
    CAM.tYaw = CAM.yaw = 0;
    CAM.tPitch = CAM.pitch = 0;
    CAM.zoom = 1.25;
    CAM.tZoom = 1;
    setSky('#4a3f9c', '#1c2358', '#070b22', {
      rays: 0.12,
      rayCol: '#bda6ff',
      horizon: 0.45,
      tint: '#241a5a',
    });
    scene.fog = new THREE.FogExp2('#141a44', 0.02);
    addLights('#d9d0ff', '#1a1440', 0.8, '#ffffff', 0.9, [4, 10, 8]);
    setCamera(V3(0, 2.6, 12.5), V3(0, 1.75, 0), 40);
    const host = new THREE.Mesh(GEO.sphere, jelly(0.47, 0.6, { wob: 0.03, alpha: 0.85, l: 0.45 }));
    host.scale.set(7.5, 3, 3.4);
    host.position.y = -2.95;
    envGroup.add(host);
    const ph = makePhage();
    envGroup.add(ph);
    const small = [];
    for (let i = 0; i < 5; i++) {
      const q = makePhage(['#5db4ff', '#ff8ec0', '#59d99a'][i % 3]);
      q.scale.setScalar(rnd(0.16, 0.26));
      q.position.set((i % 2 ? 1 : -1) * rnd(3, 6.5), rnd(1.5, 5.5), rnd(-6, -2));
      q.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3));
      envGroup.add(q);
      small.push(q);
    }
    const dust = particles(90, [-9, 9, -1, 8, -8, 3], '#cfc4ff', 0.08, 0.5);
    labRig = { ph, host, push: 0 };
    envStep = (t) => {
      const u = ph.userData;
      labRig.push *= 0.95;
      const sq = 1 - 0.14 * labRig.push;
      ph.scale.y = sq;
      ph.rotation.y += 0.004;
      u.dna.rotation.y += 0.02;
      u.dna.scale.setScalar(1.35 * (1 + 0.05 * Math.sin(t * 2)));
      ph.position.y = Math.sin(t * 1.3) * 0.03;
      small.forEach((q, i) => {
        q.rotation.x += 0.003;
        q.rotation.z += 0.002;
        q.position.y += Math.sin(t + i * 2) * 0.003;
      });
      drift(dust, 0.004, t);
    };
    envUpdate = () => {};
    resize();
  }
  function labPulse(ok) {
    if (!labMode || !labRig) return;
    labRig.push = 1;
    ringAt(V3(0, 0.2, 0.6), ok ? '#ffcf5a' : '#7f8fb8');
    if (ok) burstAt(V3(0, 3.2, 0.6), '#ffcf5a', 16);
  }

  function buildEra(state, o = {}) {
    S = state;
    eraToken++;
    titleMode = !!o.title;
    labMode = false;
    labRig = null;
    const key = CH[S.ch].key,
      c = CH[S.ch];
    clearGroup(envGroup);
    clearGroup(actorGroup);
    clearGroup(fxGroup);
    fx = [];
    sprites = new Map();
    neighbors = [];
    predator = null;
    fronds = [];
    sheltered = 0;
    lvlNow = 0;
    shake = 0;
    CAM.tYaw = CAM.yaw = 0;
    CAM.tPitch = CAM.pitch = 0;
    CAM.zoom = 1.5;
    CAM.tZoom = 1;
    BOUNDS = { x: [-5, 5], y: [1, 6.8], z: [-2, 2] };
    if (key === 'land') {
      BOUNDS = { x: [-5, 5], y: [-3.4, -0.8], z: [4.3, 4.3] };
      setCamera(V3(0, 2.2, 15), V3(0, -0.4, 0), 50);
    } else setCamera(V3(0, 4.4, 15.5), V3(0, 3.7, 0), 49);
    ENV[key]();
    if (c.neighbors)
      for (let i = 0; i < 6; i++) {
        const n = makeCell(HUE_NB, { tail: true });
        n.scale.setScalar(0.56);
        n.position.set(i % 2 ? rnd(5.7, 6.1) : rnd(-6.1, -5.7), 1.4 + i * 0.95, rnd(-1.5, 1));
        n.userData.ph = rnd(0, 6);
        n.userData.vy = rnd(-0.006, 0.006);
        n.userData.pickInfo = 'neighbor';
        actorGroup.add(n);
        neighbors.push(n);
      }
    if (c.clump && !titleMode) {
      predator = makePredator();
      actorGroup.add(predator);
    }
    sync(null);
  }
  function cellRadius() {
    const k = CH[S.ch].key;
    if (k === 'land') return 0.52;
    if (k === 'merger') return 0.44;
    return 0.76 * Math.max(0.68, 1 - Math.max(0, S.cells.length - 14) * 0.012);
  }
  function sync(rep) {
    const c = CH[S.ch],
      flat = c.key === 'land',
      ids = new Set([...S.cells, ...S.hosts].map((x) => x.id));
    let boom = 0;
    for (const [id, sp] of sprites)
      if (!ids.has(id) && !sp.die) {
        sp.die = 1;
        if (sp.kind === 'me') sp.delay = Math.floor(8 + boom++ * 2.2);
      }
    S.cells.forEach((x) => {
      let sp = sprites.get(x.id);
      if (!sp) {
        const par = x.parent ? sprites.get(x.parent) : null,
          obj = makeCell(HUE_ME + rnd(-0.02, 0.02), {
            tail: S.ch > 0 && !flat && c.key !== 'merger',
            collar: c.key === 'together',
          });
        actorGroup.add(obj);
        sp = {
          id: x.id,
          kind: 'me',
          obj,
          v: V3(rnd(-0.02, 0.02), rnd(-0.02, 0.02), flat ? 0 : rnd(-0.02, 0.02)),
          ph: rnd(0, 6),
          born: par ? 0 : 1,
        };
        if (par) {
          obj.position.copy(par.obj.position);
          const d = V3(rnd(-1, 1), rnd(-1, 1), flat ? 0 : rnd(-1, 1))
            .normalize()
            .multiplyScalar(0.06);
          sp.v.copy(d);
          par.v.copy(d).multiplyScalar(-0.6);
          par.obj.userData.mat.uniforms.flash.value = 0.35;
        } else obj.position.set(rnd(...BOUNDS.x), rnd(...BOUNDS.y), rnd(...BOUNDS.z));
        obj.userData.cellId = x.id;
        sprites.set(x.id, sp);
      }
      sp.has = x.g.has(c.need);
      sp.half = c.key === 'nitro' && x.g.has('half');
      sp.sig = c.boost && x.g.has(c.boost);
      sp.bad = x.bad;
    });
    S.hosts.forEach((x, i) => {
      let sp = sprites.get(x.id);
      if (!sp) {
        const plant = c.hostKind === 'plant',
          obj = plant ? makePlant() : makeHost();
        const X = -5.2 + (i * 10.4) / Math.max(1, c.hosts - 1);
        if (plant) obj.position.set(X, 0.05, rnd(-1, 0.5));
        else {
          obj.position.set(X, i % 2 ? 2.1 : 5.2, -1.2);
          obj.scale.setScalar(1.25);
        }
        obj.userData.side = Math.random() < 0.5 ? -1 : 1;
        actorGroup.add(obj);
        sp = { id: x.id, kind: 'host', plant, obj, y0: obj.position.y, ph: rnd(0, 6) };
        sprites.set(x.id, sp);
      }
      if (!rep || !x.g.has(c.need)) sp.has = x.g.has(c.need);
    });
    if (!rep) return;
    const tok = eraToken,
      me = [...sprites.values()].filter((s) => s.kind === 'me' && !s.die);
    rep.gained.forEach((gn, i) => {
      const sp = sprites.get(gn.id);
      if (sp)
        setTimeout(
          () => {
            if (tok !== eraToken) return;
            ringAt(sp.obj.position.clone(), GCOL[gn.gene]);
            if (i < 3) labelAt(sp.obj.position.clone(), gn.gene);
          },
          250 + i * 90,
        );
    });
    for (const gn of rep.got) {
      const sp = sprites.get(gn.id);
      if (!sp) continue;
      const src = c.hosts
        ? me.filter((m) => m.has)[Math.floor(Math.random() * me.filter((m) => m.has).length)]
        : null;
      const from = src
        ? src.obj.position.clone()
        : neighbors.length
          ? neighbors[Math.floor(Math.random() * neighbors.length)].position.clone()
          : null;
      const to = sp.obj.position.clone().add(V3(0, sp.plant ? 2.2 : 0, 0));
      const done = () => {
        sp.has = true;
      };
      if (from) plasmidFly(from, to, gn.gene, done);
      else {
        ringAt(to, GCOL[gn.gene]);
        done();
      }
    }
    sheltered = rep.act === 'shelter' ? 1 : 0;
    if (rep.dose) {
      if (!calm) shake = 0.8;
      for (let i = 0; i < 12; i++)
        setTimeout(() => {
          if (tok === eraToken) pillDrop();
        }, i * 50);
    }
    if (rep.virus || rep.event === 'phage')
      for (let i = 0; i < 5; i++)
        virusFly(V3(rnd(...BOUNDS.x), rnd(...BOUNDS.y), rnd(...BOUNDS.z)));
    if (rep.event === 'meteor') meteor();
    if (predator && rep.died) {
      predator.userData.lunge = 1;
    }
  }

  // ---------- picking ----------
  const ray = new THREE.Raycaster();
  function pick(x, y) {
    if (!onPick || titleMode || !S) return;
    const v = new THREE.Vector2((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    ray.setFromCamera(v, camera);
    let best = null,
      bd = 1e9;
    for (const sp of sprites.values()) {
      if (sp.die || sp.kind !== 'me') continue;
      const p = sp.obj.position,
        d = ray.ray.distanceToPoint(p),
        z = p.distanceTo(camera.position);
      if (d < cellRadius() * 1.35 && z < bd) {
        bd = z;
        best = sp;
      }
    }
    if (best) {
      best.obj.userData.mat.uniforms.flash.value = 0.6;
      onPick(best.id, x, y);
    } else onPick(null);
  }

  // ---------- loop ----------
  let last = 0,
    acc = 0,
    slow = 0,
    frames = 0;
  function stepWorld(t) {
    const lvl = lvlNow,
      flat = CH[S.ch].key === 'land',
      clump = CH[S.ch].clump,
      live = [];
    envStep(t, lvl);
    if (shake > 0) {
      shake *= 0.92;
      if (shake < 0.02) shake = 0;
    }
    neighbors.forEach((n) => {
      n.position.y += n.userData.vy;
      if (n.position.y < 1 || n.position.y > 7) n.userData.vy *= -1;
    });
    for (const sp of sprites.values()) {
      if (sp.kind === 'host') {
        if (sp.die) {
          sp.die++;
          const k = Math.max(0.01, 1 - sp.die / 80);
          if (sp.plant) {
            sp.obj.scale.y = k;
          } else sp.obj.scale.setScalar(1.25 * k);
          if (sp.die > 80) {
            if (!sp.plant) burstAt(sp.obj.position, '#e79ad0');
            actorGroup.remove(sp.obj);
            sprites.delete(sp.id);
          }
        }
        continue;
      }
      if (sp.die) {
        if (--sp.delay <= 0) {
          burstAt(sp.obj.position.clone(), new THREE.Color().setHSL(HUE_ME, 0.6, 0.7));
          actorGroup.remove(sp.obj);
          sprites.delete(sp.id);
        }
        continue;
      }
      live.push(sp);
    }
    const rad = cellRadius(),
      R2 = (rad * 1.9) ** 2;
    let cx = 0,
      cy = 0,
      cz = 0,
      n = 0;
    if (clump)
      for (const s of live)
        if (s.has) {
          cx += s.obj.position.x;
          cy += s.obj.position.y;
          cz += s.obj.position.z;
          n++;
        }
    if (n) {
      cx /= n;
      cy /= n;
      cz /= n;
    }
    for (let i = 0; i < live.length; i++) {
      const a = live[i],
        p = a.obj.position;
      for (let j = i + 1; j < live.length; j++) {
        const q = live[j].obj.position,
          dx = p.x - q.x,
          dy = p.y - q.y,
          dz = flat ? 0 : p.z - q.z,
          d = dx * dx + dy * dy + dz * dz;
        if (d < R2 && d > 1e-4) {
          const k = 0.0016 / Math.sqrt(d);
          a.v.x += dx * k;
          a.v.y += dy * k;
          a.v.z += dz * k;
          live[j].v.x -= dx * k;
          live[j].v.y -= dy * k;
          live[j].v.z -= dz * k;
        }
      }
      const jit = sheltered ? 0.0005 : 0.0015;
      a.v.x += rnd(-jit, jit);
      a.v.y += rnd(-jit, jit);
      if (!flat) a.v.z += rnd(-jit, jit);
      if (clump && a.has && n > 1) {
        a.v.x += (cx - p.x) * 0.0009;
        a.v.y += (cy - p.y) * 0.0009;
        a.v.z += (cz - p.z) * 0.0009;
      }
      if (sheltered && !flat) a.v.y -= 0.0009;
      a.v.multiplyScalar(0.985);
      const mx = a.born < 1 ? 0.06 : 0.022;
      if (a.v.length() > mx) a.v.setLength(mx);
      p.add(a.v);
      [
        ['x', BOUNDS.x],
        ['y', BOUNDS.y],
        ['z', BOUNDS.z],
      ].forEach(([k, b]) => {
        if (p[k] < b[0]) {
          p[k] = b[0];
          a.v[k] = Math.abs(a.v[k]);
        }
        if (p[k] > b[1]) {
          p[k] = b[1];
          a.v[k] = -Math.abs(a.v[k]);
        }
      });
      if (a.born < 1) a.born = Math.min(1, a.born + 0.025);
    }
    if (predator) {
      const u = predator.userData;
      u.cil.rotation.x += 0.08;
      if (u.lunge > 0) {
        u.lunge -= 0.012;
        const k = 1 - u.lunge;
        predator.position.set(lerp(-9.5, 9.5, k) * u.dir, 3.8 + Math.sin(k * 9) * 1.1, 1.2);
        if (u.lunge <= 0) u.dir *= -1;
      } else {
        u.a += 0.0035;
        predator.position.set(Math.sin(u.a) * 6.4 * -1, 5.4 + Math.sin(u.a * 2.3) * 1.1, -4.6);
      }
      const vx = u.lunge > 0 ? u.dir : -Math.cos(u.a);
      predator.rotation.y = vx > 0 ? -0.35 : Math.PI + 0.35;
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.life++;
      f.upd(f);
      if (f.life >= f.max) {
        fxGroup.remove(f.obj);
        f.obj.traverse((n) => {
          if (n.material && !n.material._shared) n.material.dispose();
        });
        fx.splice(i, 1);
      }
    }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (!S || !renderer) return;
    const dt = Math.min(100, now - last);
    last = now;
    acc += dt;
    const t = now / 1000;
    U.t.value = t;
    const c = CH[S.ch],
      flat = c.key === 'land';
    lvlNow = lerp(lvlNow, titleMode ? 0.05 : meterLevel(S), Math.min(1, dt * 0.003));
    let n = 0;
    while (acc >= 16.6 && n < 5) {
      stepWorld(t);
      acc -= 16.6;
      n++;
    }
    if (n === 5) acc = 0;
    envUpdate(t, lvlNow);
    CAM.yaw = lerp(
      CAM.yaw,
      CAM.tYaw +
        (CAM.drag || calm ? 0 : Math.sin(t * (titleMode ? 0.1 : 0.15)) * (titleMode ? 0.3 : 0.06)),
      0.06,
    );
    CAM.pitch = lerp(CAM.pitch, CAM.tPitch, 0.06);
    CAM.zoom = lerp(CAM.zoom, CAM.tZoom, 0.05);
    const off = CAM.base.clone().sub(CAM.target),
      r = off.length() * CAM.zoom,
      yaw = Math.atan2(off.x, off.z) + CAM.yaw,
      pit = Math.asin(off.y / off.length()) + CAM.pitch;
    camera.position.set(
      CAM.target.x + r * Math.cos(pit) * Math.sin(yaw),
      CAM.target.y + r * Math.sin(pit),
      CAM.target.z + r * Math.cos(pit) * Math.cos(yaw),
    );
    if (shake > 0) {
      camera.position.x += rnd(-0.15, 0.15) * shake;
      camera.position.y += rnd(-0.15, 0.15) * shake;
    }
    camera.lookAt(CAM.target);
    neighbors.forEach((n) => {
      n.lookAt(camera.position);
      setCell(n, { kind: 'happy', badge: c.shareGene, lit: false, dull: 0 }, t);
      n.userData.knot.rotation.z += 0.01;
    });
    const rad = cellRadius();
    for (const sp of sprites.values()) {
      const o = sp.obj;
      if (sp.kind === 'host') {
        const burn = sp.has ? 0 : Math.max(0, lvlNow - 0.25) * 1.1;
        if (sp.plant) setPlant(o, sp.has, sp.die ? 1 : Math.min(1, burn));
        else {
          o.position.y = sp.y0 + Math.sin(t * 0.7 + sp.ph) * 0.18;
          o.lookAt(camera.position);
          setHost(o, sp.has, Math.min(1, burn), t, sp.die);
        }
        continue;
      }
      o.scale.setScalar(rad * (0.55 + 0.45 * sp.born) * (sp.bad ? 0.86 : 1));
      o.lookAt(camera.position);
      const u = o.userData;
      u.knot.rotation.z += 0.01;
      u.knot.rotation.y += 0.006;
      const need = !flat && c.key !== 'merger',
        danger = need && !sp.has && lvlNow > 0.4 && !titleMode;
      setCell(
        o,
        {
          kind: sp.die
            ? 'worry'
            : sheltered
              ? 'sleep'
              : sp.bad
                ? 'sick'
                : danger
                  ? 'worry'
                  : sp.has && need
                    ? 'proud'
                    : 'happy',
          badge: titleMode
            ? null
            : flat
              ? sp.sig
                ? 'sig'
                : null
              : sp.has
                ? c.need
                : sp.half
                  ? 'half'
                  : null,
          lit: sp.has && !flat,
          dull: sp.bad ? 0.85 : danger ? 0.35 : 0,
        },
        t,
      );
    }
    renderer.render(scene, camera);
    // drop the resolution on devices that cannot keep up
    if (dt < 100) {
      frames++;
      slow += dt;
      if (frames >= 90) {
        const avg = slow / frames;
        if (avg > 27 && pr > 0.8) {
          pr = Math.max(0.8, pr * 0.8);
          renderer.setPixelRatio(pr);
          resize();
        }
        frames = 0;
        slow = 0;
      }
    }
  }
  const api = {
    init,
    buildEra,
    lab,
    labPulse,
    sync,
    resize,
    start() {
      requestAnimationFrame(frame);
    },
    calm(v) {
      calm = v;
    },
    webgl: (() => {
      try {
        const c = document.createElement('canvas');
        return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
      } catch (e) {
        return false;
      }
    })(),
    screenOf(id) {
      const sp = sprites.get(id);
      if (!sp) return null;
      const p = sp.obj.position.clone().project(camera);
      return { x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight };
    },
  };
  return api;
})();
