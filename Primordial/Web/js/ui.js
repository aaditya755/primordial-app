// ===================== GAME FLOW & SCREENS =====================
(function () {
  'use strict';
  const { CH, GENES, TRAITS, DIFF, COST, EVENTS } = ENG;
  const inApp = !!(
    window.webkit &&
    window.webkit.messageHandlers &&
    window.webkit.messageHandlers.haptic
  );
  const T = (s) =>
    s.replace(/\[(\w+)\]/g, (m, k) => (GCOL[k] ? geneBadge(k, 21) : ICONS[k] ? iconSVG(k, 18) : m));
  const pct = (x) =>
    x <= 0 ? '0%' : x < 0.01 ? 'under 1%' : x >= 0.995 ? '100%' : Math.round(x * 100) + '%';
  const plural = (n, w, p = `${w}s`) => `${n} ${n === 1 ? w : p}`;

  // ---------- saving (on this device only) ----------
  const KEY = 'primordial.v2';
  const blank = () => ({
    best: {},
    genes: [],
    ach: {},
    reach: 0,
    run: null,
    daily: null,
    looked: 0,
    coached: false,
    rank: 0,
    lab: { found: {}, ok: {}, notes: {}, seen: {}, cs: {}, last: {}, figs: {} },
    set: {
      music: 0.7,
      sfx: 0.8,
      muted: false,
      calm: matchMedia('(prefers-reduced-motion:reduce)').matches,
      open: false,
      agent: true,
      diff: 'normal',
    },
  });
  let D = blank();
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.set) {
      const b = blank();
      D = Object.assign(b, s, {
        set: Object.assign(b.set, s.set),
        lab: Object.assign(b.lab, s.lab),
      });
    }
  } catch (e) {}
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(D));
    } catch (e) {}
  };

  let S = null,
    ci = 0,
    busy = false,
    mode = { type: 'title' },
    losses = 0,
    low = 99,
    popGene = -1,
    closer = null,
    timers = 0;
  function haptic(k) {
    try {
      if (inApp) window.webkit.messageHandlers.haptic.postMessage(k);
      else if (navigator.vibrate && !D.set.muted)
        navigator.vibrate(
          k === 'rank' ? [40, 70, 90] : k === 'heavy' ? 40 : k === 'warning' ? 25 : 12,
        );
    } catch (e) {}
  }
  const later = (f, ms) => {
    const t = timers;
    setTimeout(() => {
      if (t === timers) f();
    }, ms);
  }; // dropped if the player leaves the era

  function award(k) {
    if (D.ach[k]) return;
    D.ach[k] = 1;
    save();
    const [n, d] = TROPHIES[k];
    toast(iconSVG('trophy', 26, '#ffcf5a'), n, d);
    SND.sfx('badge');
  }
  // one at a time, so a promotion never hides a trophy
  const toasts = [];
  let toastOn = false;
  function toast(icon, a, b, cl = '') {
    if (toasts.length < 6) toasts.push([icon, a, b, cl]);
    if (!toastOn) nextToast();
  }
  function nextToast() {
    const q = toasts.shift();
    if (!q) {
      toastOn = false;
      return;
    }
    toastOn = true;
    const el = $('toast');
    el.innerHTML = `${q[0]}<span><b>${q[1]}</b><small>${q[2]}</small></span>`;
    el.className = 'on ' + q[3];
    setTimeout(
      () => {
        el.classList.remove('on');
        setTimeout(nextToast, 480);
      },
      toasts.length ? 2200 : 3600,
    );
  }

  // ---------- career ranks and the notebook ----------
  function checkRank() {
    const had = D.rank,
      now = AGENT.rank(AGENT.progress(ENG, D), had);
    if (now <= had) return null;
    D.rank = now;
    save();
    const n = RANK_TEXT[AGENT.RANKS[now - 1].id];
    toast(emblem(now - 1, 46), 'Promoted: ' + n, 'See your badge in your credentials.', 'rankup');
    SND.sfx('rank');
    haptic('rank');
    return now;
  }
  function fullBook() {
    if (CH.every((c) => D.lab.found[c.key]) && Object.keys(NOTES).every((k) => D.lab.notes[k]))
      award('notes');
  }
  function logFound(k, n) {
    D.lab.cs[k] = { ...D.lab.cs[k], [n]: 1 };
    const first = !D.lab.found[k];
    D.lab.found[k] = 1;
    save();
    if (first) {
      fullBook();
      checkRank();
    }
  }
  // 0 is the phage-era dilemma, 1 the classic experiment. A save from before the phage eras only knows the classics.
  const caseOf = (k, n) => (n ? LAB[k] : CASE[k]),
    logged = (k) =>
      D.lab.found[k] ? [0, 1].filter((n) => (D.lab.cs[k] ? D.lab.cs[k][n] : n)) : [];
  const theCase = (k) =>
    caseOf(
      k,
      mode.lab && mode.lab.ch === ci && mode.lab.c != null ? mode.lab.c : logged(k)[0] || 0,
    );
  function logNote(k) {
    if (D.lab.notes[k]) return;
    D.lab.notes[k] = 1;
    save();
    toast(iconSVG('book', 24, '#ffcf5a'), 'Field note logged', NOTES[k][0]);
    fullBook();
  }

  // ---------- cards ----------
  let lastFocus = null;
  function show(html, o = {}) {
    if ($('ov').classList.contains('hidden')) lastFocus = document.activeElement;
    closer = o.close || null;
    const p = $('pop');
    p.className = 'card' + (o.wide ? ' wide' : '') + (o.lab ? ' labcard' : '');
    $('ov').classList.toggle('labview', !!o.lab);
    $('ov').dataset.stay = o.lab ? '1' : '';
    if (!document.body.classList.contains('docked')) closeDrawer();
    p.innerHTML =
      (closer
        ? `<button class="x" data-x aria-label="Close">${iconSVG('close', 20, '#12304a')}</button>`
        : '') + html;
    const h = p.querySelector('h2');
    if (h) {
      h.id = 'popH';
      p.setAttribute('aria-labelledby', 'popH');
    }
    p.style.animation = 'none';
    void p.offsetWidth;
    p.style.animation = '';
    $('ov').classList.remove('hidden');
    p.scrollTop = 0;
    hideInspect();
    p.focus({ preventScroll: true });
    const x = p.querySelector('[data-x]');
    if (x) x.onclick = closeCard;
  }
  function hide() {
    $('ov').classList.add('hidden');
    closer = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function closeCard() {
    if (closer) {
      const c = closer;
      SND.sfx('back');
      hide();
      c();
    }
  }
  $('ov').addEventListener('click', (e) => {
    if (e.target === $('ov') && !$('ov').dataset.stay) closeCard();
  });
  const on = (id, f) => {
    const b = $(id);
    if (b)
      b.onclick = () => {
        SND.sfx('tap');
        f();
      };
  };
  const starRow = (n, s = 34, anim) =>
    `<div class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2]
      .map(
        (i) =>
          `<span style="display:flex">${iconSVG('star', s, i < n ? '#e9a820' : '#d8d2c1')
            .replace('<svg', '<svg style="animation-delay:' + (anim ? 0.35 + i * 0.3 : 0) + 's"')
            .replace(' style="vertical-align:-0.18em"', '')}</span>`,
      )
      .join('')}</div>`;

  // ---------- panels ----------
  $('muteBtn').onclick = () => {
    D.set.muted = !D.set.muted;
    SND.setMuted(D.set.muted);
    drawMute();
    save();
  };
  function drawMute() {
    $('muteBtn').innerHTML = iconSVG(D.set.muted ? 'mute' : 'sound', 22, '#fff');
    $('muteBtn').setAttribute('aria-label', D.set.muted ? 'Turn sound on' : 'Turn sound off');
  }
  $('menuBtn').innerHTML = iconSVG('menu', 22, '#fff');
  $('menuBtn').onclick = () => {
    SND.sfx('tap');
    pauseMenu();
  };
  const ACTS = [
    ['grow', 'Grow'],
    ['share', 'Share'],
    ['mutate', 'Mutate'],
    ['shelter', 'Shelter'],
  ];
  $('acts').innerHTML = ACTS.map(
    ([k, n], i) =>
      `<button class="act ${k}" data-a="${k}" aria-keyshortcuts="${i + 1}"><span class="cost">${COST[k] < 0 ? '+1' : COST[k]}${iconSVG('atp', 11, '#ffcf5a')}</span>${iconSVG(k, 28, '#fff')}<b>${n}</b><small></small></button>`,
  ).join('');
  document.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => play(b.dataset.a)));
  $('strip').onclick = () => {
    SND.sfx('tap');
    report();
  };

  function ribbon() {
    return mode.ribbon || [];
  }
  function renderTL() {
    const list = mode.type === 'daily' ? mode.plan.eras : CH.map((_, i) => i),
      at = list.indexOf(ci);
    $('tl').innerHTML =
      `<div class="fill" style="width:calc((100% - 36px)*${list.length > 1 ? at / (list.length - 1) : 0})"></div>` +
      list
        .map((i) => {
          const c = CH[i],
            g = ribbon().includes(i) ? c.need : null,
            now = i === ci && !g;
          return `<div class="node ${g ? 'done' : ''} ${now ? 'now' : ''} ${i === popGene ? 'pop' : ''}"><div class="dot" style="${g ? 'background:' + GCOL[g] : ''}">${iconSVG(g || ERA_ICON[c.key], 17, g ? '#fff' : now ? '#ffe7a6' : '#7fa5b5')}</div><small>${ERA_SHORT[c.key]}</small></div>`;
        })
        .join('');
    popGene = -1;
  }
  function haveCount() {
    return CH[S.ch].hosts ? ENG.hostsWon(S) : ENG.carriers(S);
  }
  function renderHUD() {
    const c = CH[S.ch],
      o = ENG.odds(S),
      m = ENG.mods(S),
      lvl = ENG.meterLevel(S),
      k = haveCount(),
      done = !!S.over;
    $('chTitle').textContent = c.title;
    $('chEra').textContent = c.era;
    $('turn').textContent = `${S.gen} of ${c.gens}`;
    $('goal').innerHTML =
      `<span>${T(STORY[c.key].goal)}</span><span class="count ${k >= c.win ? 'met' : ''}" title="You need ${c.win} at the end. Broken cells don't count.">${k} of ${c.win}</span>`;
    const left = c.meter.invert ? 1 - lvl : lvl,
      r = o.strike,
      rc = r > 0.6 ? '#ff6b5e' : r > 0.25 ? '#ffb648' : '#59d99a',
      marks = c.doses || c.pulses;
    $('meters').innerHTML =
      `<div class="panel"><div class="lab"><span>${c.meter.label}</span><b>${marks ? `${marks.filter((d) => d <= S.gen).length} of ${marks.length}` : pct(left)}</b></div><div class="bar"><i style="width:${left * 100}%;background:${c.meter.col}"></i></div></div>
   <div class="panel" title="Chance that each ${c.hosts ? (c.hostKind === 'plant' ? 'plant' : 'giant cell') : 'cell'} without the gene dies next turn"><div class="lab"><span>Next turn${c.hosts ? '' : ', no ' + geneBadge(c.need, 17)}</span><b style="color:${rc}">${done ? '–' : r <= 0 ? 'safe' : pct(r) + ' risk'}</b></div><div class="bar"><i style="width:${done ? 0 : r * 100}%;background:${rc}"></i></div></div>`;
    $('vig').classList.toggle('risk', !done && r > 0.6);
    const bad = S.cells.filter((x) => x.bad).length;
    $('strip').innerHTML =
      `<span><b>${S.cells.length}</b> cell${S.cells.length === 1 ? '' : 's'}</span><span>${geneBadge(c.carrier || c.need, 19)} <b>${pct(S.cells.length ? S.cells.filter((x) => x.g.has(c.carrier || c.need) && !x.bad).length / S.cells.length : 0)}</b></span>${bad ? `<span style="color:#ffb3b3"><b>${bad}</b> broken</span>` : ''}${spark()}${iconSVG('chart', 19, '#a7c7d4')}`;
    $('energy').innerHTML =
      iconSVG('atp', 15, '#ffcf5a') +
      `<span>Energy ${S.energy}</span>` +
      Array.from({ length: m.maxE }, (_, i) => `<i class="${i < S.energy ? 'on' : ''}"></i>`).join(
        '',
      ) +
      `<button class="botbtn" data-bot aria-label="Open the research agent">${iconSVG('phage', 17, '#d8c9ff')}Phage-Bot</button>`;
    const sub = {
      grow: c.key === 'land' ? 'more helpers' : `${pct(o.lucky)} lucky per copy`,
      share: c.hosts
        ? `${pct(o.share)} per ${c.hostKind === 'plant' ? 'plant' : 'giant'}`
        : c.shareGene
          ? `${pct(o.share)} per cell`
          : 'no gene here, mends broken',
      mutate: `${pct(o.luckyMut)} lucky per copy`,
      shelter: r > 0 ? `risk drops to ${pct(o.strikeSheltered)}` : 'no danger yet',
    };
    document.querySelectorAll('[data-a]').forEach((b) => {
      const a = b.dataset.a;
      b.querySelector('small').textContent = sub[a];
      b.disabled = !ENG.canAct(S, a) || !!S.eventKey;
      b.classList.toggle(
        'pulse',
        !D.coached && mode.type === 'story' && S.gen === 0 && S.ch === 0 && a === 'grow',
      );
    });
    SND.setTension(done ? 0 : Math.max(lvl * 0.75, r) * 0.95 + 0.05);
  }
  function spark() {
    const h = S.hist,
      H = Math.max(10, ...h.map((p) => p.n)),
      G = CH[S.ch].gens,
      x = (i) => (i / G) * 100,
      y = (v) => 24 - (v / H) * 22;
    const L = (k) =>
      h.map((p, i) => `${i ? 'L' : 'M'}${x(p.gen).toFixed(1)} ${y(p[k]).toFixed(1)}`).join('');
    return `<svg class="spark" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><path d="${L('n')}" fill="none" stroke="#86a9b8" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="${L('k')}" fill="none" stroke="#5db4ff" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`;
  }

  const P = (ic, col, html, cl = '') =>
    `<p class="${cl}">${ic ? iconSVG(ic, 18, col) : ''}<span>${T(html)}</span></p>`;
  function whyText(rep) {
    const c = CH[S.ch],
      L = [],
      who = c.hostKind === 'plant' ? 'plant' : 'giant';
    if (rep.act === 'grow' || rep.act === 'mutate') {
      let s = rep.born ? `${plural(rep.born, 'new copy', 'new copies')}.` : 'No room to copy.';
      if (rep.broke) s += ` ${rep.broke} came out broken.`;
      if (rep.gained.length)
        s += ` <b>${plural(rep.gained.length, 'lucky mistake')}</b> made ${[...new Set(rep.gained.map((g) => '[' + g.gene + ']'))].join(' ')}`;
      else if (rep.born) s += ' No lucky mistakes.';
      if (rep.crowded) s += ' The water is full.';
      L.push(P(rep.act, rep.act === 'grow' ? '#59d99a' : '#b79bff', s));
    }
    if (rep.act === 'share') {
      let s = c.hosts
        ? rep.hostGot
          ? `<b>${plural(rep.hostGot, who)}</b> took in [${c.need}]!`
          : ENG.hostPower(S)
            ? `No ${who} took the gene this time.`
            : `None of your cells has [${c.carrier}] to offer yet.`
        : rep.got.length
          ? `<b>${plural(rep.got.length, 'cell')}</b> took [${rep.got[0].gene}] from neighbors!`
          : c.shareGene
            ? 'Your cells reached out but got nothing useful.'
            : 'Nobody nearby has the gene you need.';
      if (rep.fixed)
        s += ` ${rep.fixed} broken ${rep.fixed === 1 ? 'cell was' : 'cells were'} mended.`;
      L.push(P('share', '#ff8ec0', s));
      if (rep.virus)
        L.push(
          P(
            'virus',
            '#d08bff',
            `A virus came along and killed <b>${plural(rep.virus, 'cell')}</b>.`,
          ),
        );
    }
    if (rep.act === 'shelter') L.push(P('shelter', '#7fd0ff', 'Your cells huddled up and waited.'));
    const dead = c.hosts ? rep.hostsDied : rep.died,
      lab = rep.dose ? '<b>Antibiotic dose!</b> ' : rep.pulse ? '<b>Oxygen wave!</b> ' : '';
    if (dead)
      L.push(
        P(
          'dead',
          '#ff7b7b',
          `${lab}<b>${plural(dead, c.hosts ? who : 'cell')}</b> ${STORY[c.key].death}.`,
        ),
      );
    else if (rep.kp > 0) L.push(P('calm', '#7fd8ff', lab + 'Everyone made it through this turn.'));
    else L.push(P('calm', '#7fd8ff', 'Nature is calm. For now.'));
    if (rep.faded) L.push(P('dead', '#c3a0a0', `${plural(rep.faded, 'broken cell')} faded away.`));
    return L.join('');
  }

  // ---------- Dr. Phage-Bot, the research agent ----------
  // AGENT decides what is worth saying, this part shows it and keeps the notebook.
  let bot = { mem: AGENT.fresh(), log: [], acts: [] };
  function botText(id) {
    const c = CH[S.ch],
      k = c.key,
      e = S.diff === 'easy',
      l = BOT[id];
    if (id === 'brief' && !D.lab.found[k]) return STORY[k].hint;
    if ((id === 'brief' || id === 'recall') && !(e && l.easy)) return theCase(k)[id] || l.by[k];
    return (l.by ? (e && l.easy ? l.easy : l.by)[k] : (e && l.easy) || l.t).replace(
      /\{g\}/g,
      `[${c.need}]`,
    );
  }
  function botSay(rep, prevStrike = 0) {
    const novice = !D.coached && mode.type === 'story' && S.ch === 0;
    const r = AGENT.observe(
      AGENT.view(ENG, S, { rep, prevStrike, acts: bot.acts, known: D.lab.found, novice }),
      bot.mem,
    );
    bot.mem = r.mem;
    r.notes.forEach(logNote);
    if (!r.id) return '';
    const t = T(botText(r.id));
    bot.log.unshift({ gen: S.gen, t });
    const pb = document.querySelector('.botbtn');
    if (pb && !docked()) pb.classList.add('new');
    return `<button class="bot" data-bot>${iconSVG('phage', 20, '#d8c9ff')}<span><b>Phage-Bot:</b> ${t}</span></button>`;
  }
  // The four moves again, with their true odds and what each would be for a phage.
  // On wide screens the agent sits beside the game and stays open. Everywhere else it opens over the controls, never over the cells.
  const roomy = () => innerWidth >= 1100 && innerHeight >= 640,
    docked = () => document.body.classList.contains('docked');
  const MOVES = {
    grow: ['Grow the population', 'like a burst'],
    share: ['Share genes', 'like transduction'],
    mutate: ['Mutate genomes', 'like new tail fibers'],
    shelter: ['Shelter the population', 'like lysogenic latency'],
  };
  function drawBot() {
    const c = CH[S.ch],
      k = c.key,
      o = ENG.odds(S),
      bad = S.cells.filter((x) => x.bad).length,
      el = $('drawer'),
      [now, ...old] = bot.log,
      who = c.hosts ? (c.hostKind === 'plant' ? 'plants' : 'giants') : 'healthy cells',
      L = mode.type !== 'daily' && D.lab.found[k] ? theCase(k) : null;
    el.innerHTML = `<header><span class="who">${iconSVG('phage', 26, '#d8c9ff')}<span><b>Dr. Phage-Bot</b><small>Research agent</small></span></span><button class="icon" data-shut aria-label="Close the research agent">${iconSVG('close', 18, '#fff')}</button></header>
   ${now ? `<p class="now">${now.t}</p>` : '<p class="now">Nothing to report yet. Make a move and I\'ll watch.</p>'}
   <div class="moves">${ACTS.map(([a]) => `<button class="${a}" data-m="${a}" ${ENG.canAct(S, a) && !S.eventKey && !S.over ? '' : 'disabled'}>${iconSVG(a, 20, '#fff')}<span><b>${MOVES[a][0]}</b><small>${COST[a] < 0 ? '+1' : COST[a]}${iconSVG('atp', 11, '#ffcf5a')} ${document.querySelector(`[data-a=${a}] small`).textContent}, ${MOVES[a][1]}</small></span></button>`).join('')}</div>
   <ul class="watch"><li><b>${haveCount()} of ${c.win}</b> ${who} needed</li><li><b>${o.strike > 0 ? pct(o.strike) : 'No'}</b> risk next turn without the gene</li><li><b>${bad}</b> of ${S.cells.length} cells broken</li></ul>
   ${L ? `<div class="lablink">${figure(L.fig, 'mini')}<p><b>${L.era || L.title}.</b> ${T(L.found)}</p></div>` : `<p class="old">${T(STORY[k].hint)}</p>`}${old
     .slice(0, 4)
     .map((q) => `<p class="old"><b>Turn ${q.gen}:</b> ${q.t}</p>`)
     .join('')}
   <button class="link" data-book>Open my notebook</button>`;
    el.querySelector('[data-shut]').onclick = () => {
      SND.sfx('back');
      if (docked()) {
        D.set.agent = false;
        save();
      }
      closeDrawer(true);
    };
    el.querySelector('[data-book]').onclick = () => {
      SND.sfx('tap');
      profile('book');
    };
    el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => play(b.dataset.m)));
  }
  function openDrawer() {
    if (!S || mode.type === 'title' || !$('ov').classList.contains('hidden')) return;
    hideInspect();
    if (roomy()) {
      D.set.agent = true;
      save();
      dock();
      return;
    }
    drawBot();
    const el = $('drawer'),
      b = $('bottom'),
      side = b.offsetTop <= 0;
    el.style.height = side ? '' : Math.max(210, b.offsetHeight - 14) + 'px';
    el.classList.toggle('side', side);
    el.classList.remove('hidden');
    bot.open = true;
    el.scrollTop = 0;
    el.focus({ preventScroll: true });
  }
  function dock() {
    const want =
      roomy() &&
      D.set.agent &&
      S &&
      mode.type !== 'title' &&
      !document.body.classList.contains('in-lab');
    if (!want) {
      if (docked()) closeDrawer(true);
      return;
    }
    const el = $('drawer'),
      was = docked();
    drawBot();
    el.style.height = '';
    el.classList.remove('hidden', 'side');
    el.classList.add('dock');
    document.body.classList.add('docked');
    if (!was) W.resize();
    const pb = document.querySelector('.botbtn');
    if (pb) pb.classList.remove('new');
  }
  function closeDrawer(all) {
    if (docked()) {
      if (!all) return;
      document.body.classList.remove('docked');
      $('drawer').classList.remove('dock');
      W.resize();
    }
    $('drawer').classList.add('hidden');
    const pb = document.querySelector('.botbtn');
    if (pb && bot.open) pb.classList.remove('new');
    bot.open = false;
  }
  $('bottom').addEventListener('click', (e) => {
    if (e.target.closest('[data-bot]') && !docked()) {
      SND.sfx('tap');
      openDrawer();
    }
  });
  addEventListener('resize', () => {
    if (S && (docked() || $('drawer').classList.contains('hidden'))) dock();
  });

  // ---------- field observation: a figure up close, with labels ----------
  const figure = (k, cl = '') =>
    `<button class="fig ${cl}" data-fig="${k}" aria-label="Look closer: ${FIGS[k].name}"><img src="${IMG + FIGS[k].file}" alt="${FIGS[k].alt}" width="1600" height="900" draggable="false"><span>${iconSVG('target', 15, '#fff')} Look closer</span></button>`;
  let scope = null;
  function openScope(k) {
    const F = FIGS[k],
      n = F.spots.length;
    scope = { k, i: 0, seen: new Set(), back: document.activeElement };
    SND.sfx('data');
    hideInspect();
    $('scope').innerHTML =
      `<header><span><small>Microscopic field observation</small><b id="scT">${F.name}</b></span><button class="icon" data-sx aria-label="Close">${iconSVG('close', 20, '#fff')}</button></header>
   <div class="pan"><div class="plate"><img src="${IMG + F.file}" alt="${F.alt}" width="1600" height="900" draggable="false">${F.spots.map(([x, y, t], i) => `<button class="spot" data-s="${i}" style="left:${x}%;top:${y}%" aria-label="${i + 1}: ${t}">${i + 1}</button>`).join('')}</div></div>
   <footer><div class="legendary" aria-live="polite"></div><nav><button data-sp aria-label="Previous label">Back</button><span></span><button data-sn>Next</button></nav></footer>`;
    $('scope').classList.remove('hidden');
    $('scope').querySelector('[data-sx]').onclick = () => {
      SND.sfx('back');
      closeScope();
    };
    $('scope')
      .querySelectorAll('[data-s]')
      .forEach((b) => (b.onclick = () => look(+b.dataset.s)));
    $('scope').querySelector('[data-sp]').onclick = () => look(scope.i - 1);
    $('scope').querySelector('[data-sn]').onclick = () =>
      scope.i === n ? closeScope() : look(scope.i + 1);
    look(0, true);
    $('scope').querySelector('[data-sn]').focus({ preventScroll: true });
  }
  function look(i, first) {
    const F = FIGS[scope.k],
      n = F.spots.length,
      q = $('scope');
    if (i < 0 || i > n) return;
    scope.i = i;
    scope.seen.add(i);
    if (!first) SND.sfx('tap');
    const p = F.spots[i];
    q.querySelectorAll('.spot').forEach((b, j) => {
      b.classList.toggle('sel', j === i);
      b.classList.toggle('seen', scope.seen.has(j));
    });
    q.querySelector('.legendary').innerHTML = p
      ? `<b>${p[2]}</b><p>${p[3]}</p>`
      : `<b class="off">${iconSVG('bulb', 19, '#ffcf5a')} What this picture gets wrong</b><p>${F.off}${inApp ? '' : ` Found another mistake? Tell us at <b class="addr">${REPO}</b>`}</p>`;
    q.querySelector('nav span').textContent = `${i + 1} of ${n + 1}`;
    q.querySelector('[data-sp]').disabled = i === 0;
    q.querySelector('[data-sn]').textContent = i === n ? 'Done' : 'Next';
    if (p) {
      const pan = q.querySelector('.pan'),
        pl = q.querySelector('.plate');
      pan.scrollTo({
        left: (pl.offsetWidth * p[0]) / 100 - pan.clientWidth / 2,
        behavior: first || D.set.calm ? 'auto' : 'smooth',
      });
    }
    if (scope.seen.size === n + 1 && !D.lab.figs[scope.k]) {
      D.lab.figs[scope.k] = 1;
      save();
      if (Object.keys(D.lab.figs).length >= 3) award('observer');
    }
  }
  function closeScope() {
    if (!scope) return;
    $('scope').classList.add('hidden');
    const b = scope.back;
    scope = null;
    if (b && b.isConnected && b.focus) b.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    const f = e.target.closest('[data-fig]');
    if (f) openScope(f.dataset.fig);
  });

  // ---------- a turn ----------
  function play(a) {
    if (busy || !S || S.over || S.eventKey || !$('ov').classList.contains('hidden')) return;
    SND.unlock();
    if (!ENG.canAct(S, a)) {
      SND.sfx('nope');
      toast(iconSVG('atp', 24, '#ffcf5a'), 'Not enough energy', 'Grow to earn 1 energy.');
      return;
    }
    busy = true;
    later(() => (busy = false), 420);
    hideInspect();
    closeDrawer();
    const risk = ENG.odds(S).strike,
      rep = ENG.stepGen(S, a);
    bot.acts.push(a);
    low = Math.min(low, S.cells.length);
    W.sync(rep);
    renderHUD();
    $('why').innerHTML = whyText(rep) + botSay(rep, risk);
    $('why').scrollTop = 0;
    W.resize();
    dock();
    if (S.ch === 0 && S.gen >= 4 && !D.coached) {
      D.coached = true;
      save();
    }
    SND.sfx(a, rep.born);
    if (rep.dose) SND.sfx('dose');
    else if (rep.pulse) SND.sfx('warn');
    if (rep.gained.length || rep.got.length) SND.sfx('gene');
    if (rep.died || rep.hostsDied || rep.faded)
      SND.sfx('death', rep.died + rep.hostsDied * 2 + rep.faded);
    if (rep.virus) SND.sfx('virus');
    haptic(
      rep.gained.length || rep.got.length
        ? 'success'
        : rep.dose
          ? 'heavy'
          : rep.died || rep.hostsDied || rep.virus
            ? 'warning'
            : 'light',
    );
    if (rep.gained.length) award('first');
    if (S.over) later(S.over === 'win' ? eraWin : eraLose, 1700);
    else if (S.eventKey) later(eventCard, 1000);
  }
  function eventCard() {
    const e = EVENTS[S.eventKey];
    if (!e) return;
    SND.sfx('event');
    haptic('heavy');
    show(
      `<div class="hero" style="background:#c2582c">${iconSVG(e.icon, 46, '#fff')}</div><h2>${e.title}</h2><p>${e.text}</p><div class="choices">${['a', 'b'].map((k) => `<button class="choice" data-c="${k}"><b>${e[k].label}</b><span>${e[k].note}</span></button>`).join('')}</div>`,
    );
    document.querySelectorAll('[data-c]').forEach(
      (b) =>
        (b.onclick = () => {
          SND.sfx('tap');
          const r = ENG.resolveEvent(S, b.dataset.c);
          low = Math.min(low, S.cells.length);
          if (S.immune) award('memory');
          W.sync(r.rep);
          renderHUD();
          $('why').innerHTML = P(e.icon, '#ffb27a', r.text) + botSay(r.rep, ENG.odds(S).strike);
          W.resize();
          dock();
          if (r.rep.gained.length) SND.sfx('gene');
          if (r.rep.deaths.length) SND.sfx('death', r.rep.deaths.length);
          show(
            `<h2>${e[b.dataset.c].label}</h2><p>${r.text}</p><div class="fact"><h3>In real life</h3>${e.learn}</div><button class="ok" id="go">Carry on</button>`,
          );
          on('go', hide);
        }),
    );
  }

  // ---------- eras ----------
  function startEra(i) {
    timers++;
    busy = false;
    ci = i;
    low = 99;
    const daily = mode.type === 'daily';
    const seed = daily ? mode.plan.seed + i * 1013 : (Math.random() * 4294967296) >>> 0;
    const lab =
      !daily && mode.lab && mode.lab.ch === i && mode.lab.ok != null ? { ok: mode.lab.ok } : null;
    bot = { mem: AGENT.fresh(), log: [], acts: [] };
    S = ENG.startChapter(i, ENG.makeRng(seed), {
      traits: mode.traits || [],
      diff: mode.diff || D.set.diff,
      lab,
    });
    D.reach = Math.max(D.reach, mode.type === 'story' ? i : 0);
    if (mode.type === 'story')
      D.run = {
        ch: i,
        traits: mode.traits,
        ribbon: mode.ribbon,
        score: mode.score,
        stars: mode.stars,
        diff: mode.diff,
        lab: mode.lab,
      };
    save();
    $('title').classList.add('hidden');
    document.body.classList.remove('at-title', 'in-lab');
    renderTL();
    renderHUD();
    $('why').innerHTML = botSay(null);
    W.buildEra(S);
    W.resize();
    dock();
    SND.era(CH[i].key);
  }
  const needRow = (c) =>
    `<div class="need">${[c.win, ...c.stars].map((n, i) => `<span>${'<b style="color:#8a5d00">' + (i + 1) + '</b>'}${iconSVG('star', 15, '#e9a820')} ${n} ${c.hosts ? (c.hostKind === 'plant' ? 'plants' : 'giants') : 'cells'}</span>`).join('')}</div>`;
  // ---------- the lab ----------
  // Each era opens with a phage experiment. The player commits to a hypothesis, sees the result, and the outcome
  // carries into the simulation: a supported idea earns the era's edge, an unsupported one costs 1 energy once.
  // Either way the discovery is logged only after the player has read the result correctly.
  function toLab() {
    timers++;
    busy = false;
    closeDrawer(true);
    hideInspect();
    $('title').classList.add('hidden');
    document.body.classList.remove('at-title');
    document.body.classList.add('in-lab');
    $('vig').classList.remove('risk');
    W.lab();
    SND.era('title');
    SND.setTension(0.25);
  }
  function begin(i) {
    if (mode.type === 'daily' || (mode.lab && mode.lab.ch === i)) return eraIntro(i);
    experiment(i);
  }
  const pickCard = (list, f) =>
    document
      .querySelectorAll('[data-o]')
      .forEach((b) => (b.onclick = () => f(list[+b.dataset.o], b)));
  const optList = (l) =>
    `<div class="choices ${l[0][3] ? 'moves2' : ''}">${l.map((o, i) => `<button class="choice" data-o="${i}">${o[3] ? `<i class="ic">${iconSVG(OPT_ICON[o[0]] || 'phage', 24, '#fff')}</i>` : ''}<b>${o[0]}</b>${o[3] ? `<span>${o[3]}</span>` : ''}</button>`).join('')}</div>`;
  // The first visit is the phage-era dilemma. Coming back alternates with the classic experiment, and the dilemma returns
  // with other conditions, so the answer can't simply be remembered.
  function experiment(i) {
    const k = CH[i].key,
      n = D.lab.seen[k] || 0,
      c = n % 2,
      L = caseOf(k, c),
      R = ENG.makeRng((Math.random() * 4294967296) >>> 0),
      w = c ? (n >> 1) % 2 : D.lab.last[k] == null ? +(R() < 0.5) : 1 - D.lab.last[k],
      v = L.v[w],
      opts = ENG.shuffle([...v.opts], R),
      sub = `<div class="sub">${iconSVG('flask', 17, '#7a4fd0')} Phage era ${i + 1} of ${CH.length}${c ? ', a classic experiment' : ''}</div>`;
    toLab();
    const skip = D.lab.found[k]
      ? '<button class="quiet" id="skip">Skip the lab this time</button>'
      : '';
    const decide = () => {
      D.lab.seen[k] = n + 1;
      if (!c) D.lab.last[k] = w;
      save();
      show(
        `${sub}<h2>${L.title}</h2>${figure(L.fig, 'slim')}<p>${v.setup}</p><h3 class="ask">${v.q}</h3>${optList(opts)}`,
        { lab: true, close: title },
      );
      pickCard(opts, (o) => {
        SND.sfx('data');
        labResult(i, c, o, R);
      });
    };
    show(
      `${sub}<h2>${CASE[k].era}</h2>${figure(L.fig)}<p>${c ? `You have been here before. This time, repeat a famous experiment: <b>${L.title}</b>` : L.concept}</p><button class="ok" id="go">${c ? 'Set it up' : 'What should we test?'}</button>${skip}`,
      { lab: true, close: title },
    );
    on('go', decide);
    on('skip', () => {
      mode.lab = { ch: i, ok: null };
      eraIntro(i);
    });
  }
  function barList(ch, R) {
    const b = ch.bars.map(([n, v, w]) => [
        n,
        Math.max(0, Math.min(ch.max || 100, Math.round(v * (1 + (R() - 0.5) * 2 * w)))),
      ]),
      m = Math.max(...b.map((x) => x[1]), 1);
    return `<figure class="bars"><figcaption>${ch.t}</figcaption>${b.map(([n, v]) => `<div><span>${n}</span><i><u style="width:${(v / m) * 100}%"></u></i><b>${v}</b></div>`).join('')}<small>${ch.note || 'Example numbers that show the published pattern'}</small></figure>`;
  }
  function labResult(i, c, o, R) {
    const k = CH[i].key,
      L = caseOf(k, c),
      ok = !!o[1];
    mode.lab = { ch: i, ok, c };
    if (ok) D.lab.ok[k] = 1;
    save();
    setTimeout(() => W.labPulse(ok), 60);
    if (ok) SND.sfx('gene');
    const bars = barList(L.chart, R),
      head = `<div class="sub">${iconSVG('flask', 17, '#7a4fd0')} The result</div><h2>${ok ? 'Your hypothesis holds up' : 'The result disagrees'}</h2><p class="sub">You said: ${o[0]}</p>${L.res ? figure(L.res, 'slim') : ''}`;
    const gain = ok
      ? `<div class="goalbox">${iconSVG('bulb', 24, '#8a5d00')}<span>${T(LAB[k].edge)} You also get an extra branch to choose from if you win.</span></div>`
      : `<div class="goalbox">${iconSVG('atp', 24, '#8a5d00')}<span>Your first try at this era starts with 1 less energy. Being wrong is how most experiments end, and it still taught you something.</span></div>`;
    const done = `<div class="logged">${iconSVG('check', 18, '#13694f')} Logged in your notebook</div><div class="fact"><h3>${L.name}</h3>${T(L.found)}<small class="src">${L.src}</small></div>${gain}<button class="ok" id="go">On to the simulation</button>`;
    if (ok) {
      show(head + bars + done, { lab: true, close: title });
      logFound(k, c);
      on('go', () => eraIntro(i));
      return;
    }
    const [q, ...a] = L.read,
      opts = ENG.shuffle([...a], R); // a wrong guess still earns the discovery, once the data makes sense
    show(`${head}<p><b>${o[2]}</b></p>${bars}<h3 class="ask">${q}</h3>${optList(opts)}`, {
      lab: true,
      close: title,
    });
    pickCard(opts, (p, b) => {
      if (!p[1]) {
        SND.sfx('nope');
        b.disabled = true;
        b.insertAdjacentHTML('beforeend', '<span class="down">Look at the bars again.</span>');
        return;
      }
      SND.sfx('gene');
      W.labPulse(true);
      show(
        `<div class="sub">${iconSVG('check', 17, '#13694f')} That's it</div><h2>Now it makes sense</h2>${bars}${done}`,
        { lab: true, close: title },
      );
      logFound(k, c);
      on('go', () => eraIntro(i));
    });
  }
  function prologue() {
    toLab();
    show(
      `<div class="sub">Your first day in the lab</div><h2>How does evolution work?</h2>${figure('tree', 'slim')}<p>You can't watch cells evolve for 4 billion years. But you can watch <b>phages</b>, the viruses of bacteria. They evolve in days, and they follow the same rules.</p><p>In each of eight eras you will <b>choose a strategy</b> for a phage and see if it holds up. Then you <b>use what you learned</b> to steer a family of cells through a simulation of life's history.</p><div class="fact"><h3>${iconSVG('phage', 19, '#7a4fd0')} Meet Dr. Phage-Bot, your research agent</h3>It watches your simulations, explains what is going on and keeps your notebook. The decisions are yours.</div><button class="ok" id="go">Start the first experiment</button>`,
      { lab: true, close: title },
    );
    on('go', () => begin(0));
  }
  // After The Antibiotic: use the last discovery to treat the patient.
  function plan() {
    toLab();
    const opts = ENG.shuffle([...PLAN.opts], Math.random);
    show(
      `<div class="sub">${iconSVG('flask', 17, '#7a4fd0')} One last decision</div><h2>Your treatment plan</h2><p>${PLAN.setup}</p><h3 class="ask">${PLAN.q}</h3>${optList(opts)}`,
      { lab: true },
    );
    pickCard(opts, (o, b) => {
      if (!o[1]) {
        SND.sfx('nope');
        haptic('warning');
        b.disabled = true;
        b.insertAdjacentHTML('beforeend', `<span class="down">${o[2]}</span>`);
        return;
      }
      SND.sfx('win');
      haptic('success');
      W.labPulse(true);
      award('plan');
      show(
        `<div class="sub">Your treatment plan</div><h2>Evolution is on your side now</h2><p>${o[2]}</p><div class="fact"><h3>In real life</h3>${PLAN.real}</div><button class="ok" id="go">See how your research ended</button>`,
        { lab: true },
      );
      on('go', finale);
    });
  }

  function eraIntro(i) {
    startEra(i);
    const c = CH[i],
      n =
        mode.type === 'daily'
          ? `Era ${mode.plan.eras.indexOf(i) + 1} of 3`
          : `Simulation ${i + 1} of ${CH.length}`,
      lb =
        mode.type !== 'daily' && D.lab.found[c.key]
          ? `<p class="fromlab">${iconSVG('flask', 18, '#7a4fd0')}<span>${theCase(c.key).link}</span></p>`
          : '';
    show(
      `<div class="hero" style="background:${GCOL[c.need]}">${iconSVG(ERA_ICON[c.key], 48, '#fff')}</div><div class="sub">${n}, ${c.era.charAt(0).toLowerCase() + c.era.slice(1)}</div><h2>${c.title}</h2><p>${T(STORY[c.key].intro)}</p>${T(lb)}<div class="goalbox">${iconSVG('target', 24, '#8a5d00')}<span>${T(STORY[c.key].goal)}. End with at least <b>${c.win} ${c.hosts ? (c.hostKind === 'plant' ? 'plants' : 'giants') : 'cells'}</b> that have it.${c.hosts ? '' : " Broken cells don't count."}</span></div>${needRow(c)}<button class="ok" id="go">Start</button>`,
    );
    on('go', hide);
  }
  function record() {
    const c = CH[ci],
      r = ENG.result(S),
      b = D.best[c.key] || { stars: 0, score: 0 };
    r.isBest = r.score > b.score;
    D.best[c.key] = { stars: Math.max(b.stars, r.stars), score: Math.max(b.score, r.score) };
    if (!D.genes.includes(c.need)) D.genes.push(c.need);
    S.cells.forEach((x) =>
      x.g.forEach((g) => {
        if (!D.genes.includes(g)) D.genes.push(g);
      }),
    );
    save();
    return r;
  }
  function eraWin() {
    const c = CH[ci],
      r = record(),
      st = STORY[c.key];
    losses = 0;
    SND.sfx('win');
    mode.ribbon = [...ribbon(), ci];
    mode.score = (mode.score || 0) + r.score;
    mode.stars = [...(mode.stars || []), r.stars];
    popGene = ci;
    renderTL();
    if (c.key === 'swap') award('luca');
    if (r.stars === 3) award('stars3');
    if (CH.every((x) => (D.best[x.key] || {}).stars === 3)) award('allstars');
    if (S.diff === 'hard') award('hard');
    if (low <= 2) award('brink');
    if (c.shareGene && !S.stats.acts.share) award('noshare');
    if (!c.hosts && r.k >= 20 && r.k === S.cells.length) award('fixed');
    const up = checkRank(),
      promo = up
        ? `<div class="promo">${emblem(up - 1, 64)}<span><small>You have been promoted</small><b>${RANK_TEXT[AGENT.RANKS[up - 1].id]}</b></span></div>`
        : '';
    const last =
      mode.type === 'story'
        ? ci === CH.length - 1
        : mode.type === 'daily'
          ? mode.ribbon.length === 3
          : true;
    show(
      `<div class="hero" style="background:${GCOL[c.need]}">${iconSVG(c.need, 48, '#fff')}</div><h2>${st.win}</h2>${starRow(r.stars, 38, true)}<p><b>${r.score} points</b>${r.isBest ? ', your best for this era' : ''}</p>${promo}<div class="fact"><h3>In real life</h3>${st.fact}</div><button class="ok" id="nx">${last ? (mode.type === 'story' ? 'Treat the patient' : mode.type === 'daily' ? 'See your result' : 'Done') : 'Next era'}</button><button class="quiet" id="rp">How your gene spread</button>`,
    );
    for (let i = 0; i < r.stars; i++) setTimeout(() => SND.sfx('star', i), 1500 + i * 300);
    on('rp', () => report(() => eraWinAgain()));
    const next = () => {
      if (mode.type === 'story') last ? plan() : branch();
      else if (mode.type === 'daily') last ? dailyEnd() : begin(mode.plan.eras[mode.ribbon.length]);
      else {
        title();
        eraSelect();
      }
    };
    on('nx', next);
    const html = $('pop').innerHTML;
    function eraWinAgain() {
      show(html);
      on('rp', () => report(eraWinAgain));
      on('nx', next);
    }
  }
  // Between eras the family splits, and you follow one branch.
  function branch() {
    const next = ci + 1,
      bonus = !!(mode.lab && mode.lab.ch === ci && mode.lab.ok),
      offer = ENG.traitOffer(mode.traits, Math.random, bonus ? 4 : 3);
    if (mode.type === 'story') {
      D.run = {
        ch: next,
        traits: mode.traits,
        ribbon: mode.ribbon,
        score: mode.score,
        stars: mode.stars,
        diff: mode.diff,
      };
      D.reach = Math.max(D.reach, next);
      save();
    }
    show(
      `<div class="hero" style="background:#24597d">${iconSVG('lineage', 48, '#fff')}</div><h2>Your family splits up</h2><p>Over millions of years, different branches became good at different things. <b>Which branch do you follow?</b></p>${bonus ? '<p class="sub">Your supported hypothesis earned you a fourth choice.</p>' : ''}<div class="choices">${offer
        .map((k) => {
          const t = TRAITS[k];
          return `<button class="choice" data-t="${k}"><b>${t.name}</b><span class="up">+ ${t.up}</span><span class="down">− ${t.down}</span><i>${t.real}</i></button>`;
        })
        .join('')}</div>`,
    );
    document.querySelectorAll('[data-t]').forEach(
      (b) =>
        (b.onclick = () => {
          SND.sfx('shelter');
          mode.traits = [...mode.traits, b.dataset.t];
          begin(next);
        }),
    );
  }
  function eraLose() {
    const c = CH[ci],
      st = STORY[c.key];
    losses++;
    SND.sfx('lose');
    haptic('heavy');
    if (mode.type === 'daily') return dailyEnd();
    if (mode.lab && !mode.lab.ok) mode.lab.ok = null; // the lab setback only applies to the first try
    const k = haveCount(),
      easier = losses >= 2 && S.diff !== 'easy';
    show(
      `<div class="hero" style="background:#7a8791">${iconSVG('dead', 46, '#fff')}</div><h2>Your lineage died out</h2><p>${T(st.lose)}${k ? ` You had ${k} and needed ${c.win}.` : ''}</p><div class="goalbox">${iconSVG('bulb', 24, '#8a5d00')}<span>${T(st.tip)}</span></div><div class="fact"><h3>In real life</h3>Almost every species that ever lived has died out. Everything alive today comes from the few that made it.</div><button class="ok red" id="rt">Try this era again</button>${easier ? '<button class="quiet" id="ez">Try again on Explorer (easier)</button>' : ''}<button class="quiet" id="rp">What happened?</button>`,
    );
    const html = $('pop').innerHTML,
      wire = () => {
        on('rt', () => {
          startEra(ci);
          hide();
        });
        on('ez', () => {
          mode.diff = 'easy';
          losses = 0;
          startEra(ci);
          hide();
        });
        on('rp', () =>
          report(() => {
            show(html);
            wire();
          }),
        );
      };
    wire();
  }
  // what is still missing for the next rank, in words
  function needs(p) {
    const r = AGENT.RANKS[D.rank];
    if (!r) return '';
    const L = [];
    if (p.done < r.done) L.push(`solve ${plural(r.done - p.done, 'more era')}`);
    if (p.supported < (r.supported || 0))
      L.push(
        `get ${plural(r.supported - p.supported, 'more supported hypothesis').replace('hypothesiss', 'hypotheses')}`,
      );
    if (p.three < (r.three || 0)) L.push('earn 3 stars in any era');
    return `${RANK_TEXT[r.id]}. ${cap(L.join(', '))}.`;
  }
  function finale() {
    D.run = null;
    award('story');
    SND.era('finale');
    const total = mode.stars.reduce((a, b) => a + b, 0);
    save();
    const p = AGENT.progress(ENG, D),
      nx = needs(p);
    show(`<div class="sub">8 puzzles, 4 billion years</div><h2>Your research is complete</h2>${D.rank ? `<div class="promo">${emblem(D.rank - 1, 64)}<span><small>You are now a</small><b>${RANK_TEXT[AGENT.RANKS[D.rank - 1].id]}</b></span></div>` : ''}<div class="dna">${CH.map((c) => geneBadge(c.need, 38)).join('')}</div>${starRow(Math.round(total / CH.length), 34, true)}<p><b>${mode.score} points</b> and ${total} of ${CH.length * 3} stars on ${DIFF[mode.diff].name}. ${p.supported} of ${CH.length} hypotheses supported.</p>
  <p>You never picked a single gene. Each one came from a <b>random mistake</b> or from <b>sharing</b>, and nature decided which cells lived.</p><div class="fact"><h3>That is evolution</h3>Phages, first cells, plants and hospital germs all follow the same rule. You learned it from the smallest of them, and used it to help a patient.</div>${nx ? `<p class="sub">Next rank: ${nx}</p>` : ''}
  ${mode.traits.length ? `<p class="sub">Your branch: ${mode.traits.map((t) => TRAITS[t].name).join(', ')}</p>` : ''}<button class="ok" id="hm">Back to the start</button><button class="quiet" id="pf">Open my credentials</button><button class="quiet" id="sh">Copy my result</button>${inApp ? '' : '<button class="quiet" id="jn">Help build this game</button>'}`);
    on('jn', () => {
      title();
      joinIn();
    });
    on('pf', () => {
      title();
      profile();
    });
    on('hm', title);
    on('sh', () =>
      copy(
        `Primordial: I solved 4 billion years of evolution with phages${D.rank ? ' and became ' + RANK_TEXT[AGENT.RANKS[D.rank - 1].id] : ''}. ${mode.score} points, ${total}/${CH.length * 3} stars on ${DIFF[mode.diff].name}.` +
          link(),
      ),
    );
  }
  const link = () =>
    inApp || !/^https?:/.test(location.protocol) || !/github\.io$/.test(location.hostname)
      ? ''
      : '\n' + location.origin + location.pathname;
  function copy(t) {
    const okT = () => toast(iconSVG('check', 24, '#59d99a'), 'Copied', 'Paste it anywhere.');
    const old = () => {
      const a = document.createElement('textarea');
      a.value = t;
      document.body.appendChild(a);
      a.select();
      let k = false;
      try {
        k = document.execCommand('copy');
      } catch (e) {}
      a.remove();
      k
        ? okT()
        : toast(iconSVG('close', 24, '#ff8a8a'), 'Could not copy', 'Your browser blocked it.');
    };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(okT, old);
    else old();
  }

  // ---------- daily challenge ----------
  const today = () => {
    const d = new Date();
    return (
      d.getFullYear() +
      '-' +
      String(d.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(d.getDate()).padStart(2, '0')
    );
  };
  function dailyIntro() {
    const date = today(),
      plan = ENG.dailyPlan(date),
      b = D.daily && D.daily.date === date ? D.daily : null;
    show(
      `<div class="hero" style="background:#24597d">${iconSVG('cal', 46, '#fff')}</div><h2>Daily challenge</h2><p>Three eras, one life. Everyone who plays today gets the same eras, traits and luck.</p><div class="dna">${plan.eras.map((i) => `<span class="sub">${geneBadge(CH[i].need, 34)}<br>${CH[i].title}</span>`).join('')}</div><div class="fact"><h3>Today's branch</h3>${plan.traits.map((t) => `<b>${TRAITS[t].name}:</b> ${TRAITS[t].up.toLowerCase()}, but ${TRAITS[t].down.toLowerCase()}.`).join('<br>')}</div>${b ? `<p>Your best today: <b>${b.score} points</b></p>` : ''}<button class="ok" id="go">${b ? 'Play again' : 'Play'}</button>`,
      { close() {} },
    );
    on('go', () => {
      mode = {
        type: 'daily',
        plan,
        date,
        traits: plan.traits,
        diff: plan.diff,
        ribbon: [],
        score: 0,
        stars: [],
      };
      eraIntro(plan.eras[0]);
    });
  }
  function dailyEnd() {
    const won = mode.ribbon.length === 3,
      old = D.daily && D.daily.date === mode.date ? D.daily.score : 0,
      best = mode.score > old;
    if (!won) mode.score += ENG.result(S).score;
    if (mode.score > old) D.daily = { date: mode.date, score: mode.score };
    save();
    if (won) award('daily');
    const marks = mode.plan.eras
      .map((e, i) =>
        i < mode.stars.length ? '⭐'.repeat(mode.stars[i]) : i === mode.stars.length ? '💀' : '·',
      )
      .join(' | ');
    show(
      `<div class="hero" style="background:${won ? '#1b8a72' : '#7a8791'}">${iconSVG(won ? 'trophy' : 'dead', 46, '#fff')}</div><h2>${won ? 'All three eras survived!' : `You made it through ${plural(mode.ribbon.length, 'era')}`}</h2><p style="font-size:1.5rem;margin:.3rem"><b>${mode.score} points</b></p><p class="sub">${best && old ? 'A new best for today. ' : ''}A new challenge arrives at midnight.</p>${won ? '' : `<div class="goalbox">${iconSVG('bulb', 24, '#8a5d00')}<span>${T(STORY[CH[ci].key].tip)}</span></div>`}<button class="ok" id="sh">Copy result</button><button class="quiet" id="ag">Play again</button><button class="quiet" id="hm">Back to the start</button>`,
    );
    on('sh', () => copy(`Primordial daily ${mode.date}\n${marks}\n${mode.score} points` + link()));
    on('ag', () => {
      title();
      dailyIntro();
    });
    on('hm', title);
  }

  // ---------- population report: one line for everyone, one for carriers ----------
  function report(back) {
    const c = CH[S.ch],
      hosts = !!c.hosts,
      A = hosts ? 'h' : 'n',
      B = hosts ? 'hk' : 'k',
      who = hosts ? (c.hostKind === 'plant' ? 'plants' : 'giants') : 'cells',
      h = S.hist,
      s = S.stats;
    show(
      `<h2>How your gene is spreading</h2><p class="sub">${T(`When the share of ${who} with [${c.need}] changes, you are watching evolution happen.`)}</p><div class="legend"><span><i style="background:#4a545b"></i>All ${who}</span><span><i style="background:#2a78d6"></i>${who[0].toUpperCase() + who.slice(1)} with the ${GENES[c.need].name}</span></div><div class="chart" id="chart"></div>
  <details><summary>Show as a table</summary><table><tr><th>Turn</th><th>All</th><th>With gene</th><th>Share</th></tr>${h.map((p) => `<tr><td>${p.gen}</td><td>${p[A]}</td><td>${p[B]}</td><td>${p[A] ? Math.round((p[B] / p[A]) * 100) : 0}%</td></tr>`).join('')}</table></details>
  <div class="fact"><h3>So far this era</h3>${plural(s.born, 'copy', 'copies')} made, ${s.broke} came out broken, ${plural(s.gained, 'lucky mistake')}, ${plural(s.got, 'gene')} shared. Nature took ${s.died}, viruses took ${s.virus}.</div>${mode.traits && mode.traits.length ? `<div class="fact"><h3>Your branch</h3>${mode.traits.map((t) => `<b>${TRAITS[t].name}:</b> ${TRAITS[t].up}. ${TRAITS[t].down}.`).join('<br>')}</div>` : ''}`,
      { wide: true, close: back || (() => {}) },
    );
    drawChart($('chart'), h, A, B, c, who);
  }
  function drawChart(el, h, A, B, c, who) {
    const w = Math.max(260, el.clientWidth),
      H = 210,
      l = 34,
      r = 14,
      t = 12,
      b = 30,
      max = Math.max(hostsMax(h, A), 4),
      step = max > 30 ? 10 : max > 12 ? 5 : max > 6 ? 2 : 1,
      top = Math.ceil(max / step) * step,
      x = (g) => l + (g / c.gens) * (w - l - r),
      y = (v) => H - b - (v / top) * (H - t - b);
    const line = (k) => h.map((p, i) => `${i ? 'L' : 'M'}${x(p.gen)} ${y(p[k])}`).join(''),
      area = `${line(B)}L${x(h[h.length - 1].gen)} ${y(0)}L${x(0)} ${y(0)}Z`,
      e = h[h.length - 1];
    let grid = '';
    for (let v = 0; v <= top; v += step)
      grid += `<line x1="${l}" x2="${w - r}" y1="${y(v)}" y2="${y(v)}" stroke="#e2dccb"/><text x="${l - 7}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="#4d6779">${v}</text>`;
    for (let g = 0; g <= c.gens; g++)
      grid += `<text x="${x(g)}" y="${H - 10}" text-anchor="middle" font-size="12" fill="#4d6779">${g}</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${w} ${H}" role="img" aria-label="Turn by turn: all ${who}, and those with the gene">${grid}<path d="${area}" fill="#2a78d6" opacity=".12"/><path d="${line(A)}" fill="none" stroke="#4a545b" stroke-width="2" stroke-linejoin="round"/><path d="${line(B)}" fill="none" stroke="#2a78d6" stroke-width="2" stroke-linejoin="round"/><circle cx="${x(e.gen)}" cy="${y(e[A])}" r="4" fill="#4a545b" stroke="#fbf7ee" stroke-width="2"/><circle cx="${x(e.gen)}" cy="${y(e[B])}" r="4" fill="#2a78d6" stroke="#fbf7ee" stroke-width="2"/><line id="cx" y1="${t}" y2="${H - b}" stroke="#12304a" stroke-dasharray="3 3" visibility="hidden"/></svg><div class="tip hidden"></div>`;
    const tip = el.querySelector('.tip'),
      cx = el.querySelector('#cx');
    el.onpointermove = (ev) => {
      const bx = el.getBoundingClientRect(),
        g = Math.max(
          0,
          Math.min(h.length - 1, Math.round(((ev.clientX - bx.left - l) / (w - l - r)) * c.gens)),
        ),
        p = h[g];
      cx.setAttribute('x1', x(p.gen));
      cx.setAttribute('x2', x(p.gen));
      cx.setAttribute('visibility', 'visible');
      tip.classList.remove('hidden');
      tip.innerHTML = `Turn ${p.gen}: <b>${p[B]}</b> of ${p[A]} have it`;
      tip.style.left =
        Math.max(0, Math.min(w - tip.offsetWidth, x(p.gen) - tip.offsetWidth / 2)) + 'px';
    };
    el.onpointerdown = el.onpointermove;
    el.onpointerleave = () => {
      tip.classList.add('hidden');
      cx.setAttribute('visibility', 'hidden');
    };
  }
  const hostsMax = (h, A) => Math.max(...h.map((p) => p[A]));

  // ---------- cell inspector ----------
  let insT;
  function hideInspect() {
    $('inspect').classList.add('hidden');
  }
  function inspect(id, px, py) {
    const x = id && S && S.cells.find((q) => q.id === id);
    if (!x) return hideInspect();
    SND.sfx('tap');
    D.looked++;
    if (D.looked >= 10) award('curious');
    if (D.looked % 5 === 0) save();
    const by = {
      mistake: 'copying mistake',
      shared: 'shared by a neighbor',
      radiation: 'radiation damage',
      lab: 'a head start from your lab work',
    };
    const kids = S.cells.filter((q) => q.parent === x.id).length,
      el = $('inspect');
    el.innerHTML = `<h3>Cell ${x.id}</h3><small>${x.gen ? `${plural(x.gen, 'division')} from a founder` : 'A founder of this colony'}, ${kids ? plural(kids, 'living daughter') : 'no living daughters'}</small>${x.bad ? '<small style="color:#a03434"><b>Broken copy.</b> Its genes don\'t work, so it doesn\'t count. Its copies are broken too.</small>' : ''}<ul>${[...x.g].map((g) => `<li>${geneBadge(g, 24)}<span>${GENES[g].name}<small>${x.how[g] ? `${x.how[g].turn ? `new on turn ${x.how[g].turn}: ` : ''}${by[x.how[g].by]}` : 'inherited from earlier eras'}</small></span></li>`).join('') || '<li>No special genes yet</li>'}</ul>`;
    el.classList.remove('hidden');
    const r = el.getBoundingClientRect();
    el.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, px + 18)) + 'px';
    el.style.top = Math.max(8, Math.min(innerHeight - r.height - 8, py - r.height / 2)) + 'px';
    clearTimeout(insT);
    insT = setTimeout(hideInspect, 6000);
  }

  // ---------- field guide ----------
  const TABS = {
    play: [
      'How to play',
      () => `<p>You are a scientist. Before each era you <b>test an idea on phages</b>. Then you use the result in a simulation, where you guide a <b>family of cells</b>. Nature removes cells that lack one gene. Get that gene, spread it, and end the era with enough healthy cells that carry it.</p>
   ${[
     [
       'grow',
       '#1d8a5c',
       'Grow (+1 energy)',
       'Every cell copies itself. A few copies break, and now and then a lucky mistake makes a new gene.',
     ],
     [
       'share',
       '#c93f84',
       'Share (1 energy)',
       'Take genes from neighbors, or give yours to others. It also mends broken cells, but viruses can sneak in.',
     ],
     [
       'mutate',
       '#7a4fd0',
       'Mutate (2 energy)',
       'Half your cells copy sloppily, and luck decides what changes. New genes are 4 times more likely, but at least twice as many copies break, and a failed copy can hurt its parent too. The more broken cells you have, the worse it gets.',
     ],
     [
       'shelter',
       '#2a7fae',
       'Shelter (1 energy)',
       'Nobody copies. The risk this turn drops by more than half.',
     ],
     [
       'flask',
       '#24597d',
       'The lab',
       'A supported hypothesis gives you an advantage in that era and an extra branch afterwards. An unsupported one costs 1 energy on your first try.',
     ],
     [
       'phage',
       '#7a4fd0',
       'Dr. Phage-Bot',
       'Your research agent spots patterns, asks questions and shows what each move would mean for a phage. Tap a remark to open its panel.',
     ],
   ]
     .map(([i, c, n, d]) => entry(i, c, n, d))
     .join('')}
   <div class="fact"><h3>Good to know</h3>Broken cells can't use their genes, so they never count toward the goal. Share mends some of them.<br>Next turn shows the risk for cells <b>without</b> the gene. Cells with it are safe from nature, but not from viruses or bad luck.<br>Once a few cells have the gene, Grow is usually the fastest way to spread it.<br>Drag to look around, pinch or scroll to zoom, tap a cell to inspect it.</div>${inApp ? '' : '<p class="sub">Keyboard: <kbd>1</kbd> to <kbd>4</kbd> act, <kbd>M</kbd> sound, <kbd>R</kbd> report, <kbd>G</kbd> guide, <kbd>P</kbd> Phage-Bot, <kbd>Esc</kbd> menu.</p>'}`,
    ],
    phages: [
      'Phages',
      () =>
        `<p>Every experiment in this game copies the idea of a published one. The ones you haven't run yet stay hidden.</p>` +
        CH.map((c) => discovery(c)).join(''),
    ],
    figs: [
      'Figures',
      () =>
        `<p>Tap a picture to study it under the microscope. Every one hides at least one mistake.</p><div class="figs">${Object.keys(
          FIGS,
        )
          .map(
            (k) =>
              `<div>${figure(k)}<b>${FIGS[k].name}</b>${D.lab.figs[k] ? `<small>${iconSVG('check', 14, '#13694f')} Studied</small>` : ''}</div>`,
          )
          .join('')}</div>`,
    ],
    eras: [
      'Eras',
      () =>
        CH.map((c) =>
          entry(
            ERA_ICON[c.key],
            GCOL[c.need],
            c.title,
            STORY[c.key].fact + ' ' + STORY[c.key].more,
            c.era,
          ),
        ).join(''),
    ],
    genes: [
      'Genes',
      () =>
        `<p class="sub">You have found ${Object.keys(GENES).filter((g) => D.genes.includes(g)).length} of ${Object.keys(GENES).length}.</p>` +
        Object.keys(GENES)
          .map((g) => {
            const f = D.genes.includes(g);
            return entry(
              f ? g : 'lock',
              f ? GCOL[g] : null,
              f ? cap(GENES[g].name) : 'Not found yet',
              f ? `Stands for: ${GENES[g].real}.` : 'Keep playing to discover this one.',
            );
          })
          .join(''),
    ],
    traits: [
      'Branches',
      () =>
        Object.values(TRAITS)
          .map((t) => entry('lineage', '#24597d', t.name, t.real, `${t.up}. ${t.down}.`))
          .join(''),
    ],
    words: [
      'Words',
      () =>
        GLOSSARY.map(
          ([a, b]) => `<div class="entry"><div><h3>${a}</h3><p>${b}</p></div></div>`,
        ).join(''),
    ],
    honest: [
      'Game or real?',
      () =>
        '<p>Games simplify. Here is where this one does.</p>' +
        HONEST.map(([a, b]) => `<div class="entry"><div><h3>${a}</h3><p>${b}</p></div></div>`).join(
          '',
        ),
    ],
    sources: [
      'Sources',
      () =>
        `<p>The science comes from these. The dates of early events are estimates, and experts still debate many of them.</p>` +
        SOURCES.map((s) => `<div class="entry"><div><p>${s}</p></div></div>`).join(''),
    ],
  };
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const entry = (ic, col, h, p, sub) =>
    `<div class="entry"><div class="coin ${col ? '' : 'off'}" style="background:${col}">${iconSVG(ic, 25, '#fff')}</div><div><h3>${h}</h3>${sub ? `<div class="sub">${sub}</div>` : ''}<p>${p}</p></div></div>`;
  function guide(tab = 'play', back) {
    show(
      `<h2>Field guide</h2><div class="tabs" role="tablist">${Object.entries(TABS)
        .map(
          ([k, [n]]) =>
            `<button role="tab" data-tab="${k}" aria-selected="${k === tab}">${n}</button>`,
        )
        .join('')}</div><div role="tabpanel">${TABS[tab][1]()}</div>`,
      { wide: true, close: back || (() => {}) },
    );
    document.querySelectorAll('[data-tab]').forEach(
      (b) =>
        (b.onclick = () => {
          SND.sfx('tap');
          const sx = b.parentNode.scrollLeft;
          guide(b.dataset.tab, back);
          $('pop').style.animation = 'none';
          document.querySelector('.tabs').scrollLeft = sx;
        }),
    );
  }
  const discovery = (c) =>
    logged(c.key)
      .map((n) => {
        const L = caseOf(c.key, n);
        return entry(
          'phage',
          '#7a4fd0',
          L.name,
          T(L.found) + `<small class="src">${L.src}</small>`,
          `${n ? 'Classic experiment' : CASE[c.key].era}${D.lab.ok[c.key] ? ', hypothesis supported' : ''}`,
        );
      })
      .join('') ||
    entry(
      'lock',
      null,
      'Not discovered yet',
      `Phage era ${CH.indexOf(c) + 1}: ${CASE[c.key].era}.`,
    );
  // ---------- researcher credentials: badges, notebook, awards ----------
  const PAGES = {
    ranks: [
      'Badges',
      () => {
        const p = AGENT.progress(ENG, D),
          nx = AGENT.RANKS[D.rank],
          meter = (n, h, t) =>
            `<div class="goalrow"><span>${n}</span><b>${Math.min(h, t)} of ${t}</b><i><u style="width:${Math.min(1, h / t) * 100}%"></u></i></div>`;
        return `<div class="promo big">${emblem(Math.max(0, D.rank - 1), 86, D.rank > 0)}<span><small>${D.rank ? 'Your rank' : 'No rank yet'}</small><b>${D.rank ? RANK_TEXT[AGENT.RANKS[D.rank - 1].id] : 'New to the lab'}</b></span></div>
    ${nx ? `<div class="fact"><h3>Next: ${RANK_TEXT[nx.id]}</h3>${meter('Eras solved', p.done, nx.done)}${nx.supported ? meter('Hypotheses supported', p.supported, nx.supported) : ''}${nx.three ? meter('Eras with 3 stars', p.three, nx.three) : ''}<small class="src">An era is solved when you have won it and logged its phage discovery.</small></div>` : '<div class="fact"><h3>You reached the top</h3>There is no higher rank. Try Extinction, or teach someone else.</div>'}
    <div class="ranks">${AGENT.RANKS.map((r, i) => `<div class="${i < D.rank ? 'got' : ''} ${i === D.rank ? 'next' : ''}">${emblem(i, 58, i < D.rank)}<b>${RANK_TEXT[r.id]}</b><small>${i < D.rank ? 'Earned' : `Solve ${plural(r.done, 'era')}${r.supported ? `, ${r.supported} supported hypotheses, one 3-star era` : ''}`}</small></div>`).join('')}</div>`;
      },
    ],
    book: [
      'Notebook',
      () =>
        `<p class="sub">${CH.filter((c) => D.lab.found[c.key]).length} of ${CH.length} phage discoveries, ${Object.keys(NOTES).filter((k) => D.lab.notes[k]).length} of ${Object.keys(NOTES).length} field notes</p><h3>Phage discoveries</h3>${CH.map(discovery).join('')}<h3 class="gap">Field notes</h3><p class="sub">Dr. Phage-Bot logs these when they really happen in your simulation.</p>${Object.entries(
          NOTES,
        )
          .map(([k, [a, b]]) =>
            D.lab.notes[k]
              ? entry('book', '#24597d', a, b)
              : entry('lock', null, 'Not seen yet', 'Keep playing. Dr. Phage-Bot is watching.'),
          )
          .join('')}`,
    ],
    awards: ['Awards', () => trophyList()],
  };
  function profile(tab = 'ranks', back) {
    show(
      `<h2>Researcher credentials</h2><div class="tabs" role="tablist">${Object.entries(PAGES)
        .map(
          ([k, [n]]) =>
            `<button role="tab" data-tab="${k}" aria-selected="${k === tab}">${n}</button>`,
        )
        .join('')}</div><div role="tabpanel">${PAGES[tab][1]()}</div>`,
      { wide: true, close: back || (() => {}) },
    );
    document.querySelectorAll('[data-tab]').forEach(
      (b) =>
        (b.onclick = () => {
          SND.sfx('tap');
          profile(b.dataset.tab, back);
          $('pop').style.animation = 'none';
        }),
    );
  }
  function trophyList() {
    const n = Object.keys(TROPHIES).filter((k) => D.ach[k]).length;
    return `<p class="sub">${n} of ${Object.keys(TROPHIES).length} earned</p>${Object.entries(
      TROPHIES,
    )
      .map(([k, [a, b]]) => entry(D.ach[k] ? 'trophy' : 'lock', D.ach[k] ? '#c98a10' : null, a, b))
      .join('')}`;
  }
  // ---------- how to join in ----------
  // Shown as text, never as a link: docs/privacy.html promises that the game doesn't link to other websites.
  // Hidden in the iPhone app, which stays fully inside itself.
  const REPO = 'github.com/kroy3/primordial-app';
  function joinIn(back) {
    show(
      `<h2>Help build Primordial</h2><p>This game is free and open source. You can help make it better, even if you don't write code.</p>
  <div class="fact"><h3>Pick what suits you</h3><b>Players:</b> tell us what broke or felt confusing.<br><b>Biologists:</b> check an era against its study.<br><b>Artists:</b> redraw a picture that has a mistake in it.<br><b>Teachers:</b> make a sentence easier to read.<br><b>Coders:</b> take a small starter task.</div>
  <p>Our project page:<br><b class="addr">${REPO}</b></p><button class="ok" id="gc">Copy the address</button><p class="sub">Paste it into your browser. To take part you need a GitHub account, which is for ages 13 and up.</p>`,
      { wide: true, close: back || (() => {}) },
    );
    on('gc', () => copy('https://' + REPO));
  }
  function settings(back) {
    const s = D.set;
    show(
      `<h2>Settings</h2><label class="set">Music<input type="range" id="vm" min="0" max="1" step=".05" value="${s.music}"></label><label class="set">Sound effects<input type="range" id="vs" min="0" max="1" step=".05" value="${s.sfx}"></label>
  <label class="set"><span>Calm mode<small>No screen shake or camera drift</small></span><input type="checkbox" id="calm" ${s.calm ? 'checked' : ''}></label><label class="set"><span>Open every era<small>Handy for teachers</small></span><input type="checkbox" id="open" ${s.open ? 'checked' : ''}></label>
  <div class="set" style="display:block">Difficulty for new games<div class="seg">${Object.entries(
    DIFF,
  )
    .map(
      ([k, d]) =>
        `<button data-d="${k}" class="${s.diff === k ? 'sel' : ''}" aria-pressed="${s.diff === k}">${d.name}</button>`,
    )
    .join('')}</div></div>
  <button class="quiet" id="wipe">Erase my progress</button><p class="sub">Progress is stored only on this device. Nothing is sent anywhere.</p>${inApp ? '' : '<button class="quiet" id="jn">Help build this game</button>'}`,
      { wide: true, close: back || (() => {}) },
    );
    $('vm').oninput = (e) => {
      s.music = +e.target.value;
      SND.setVol('music', s.music);
      save();
    };
    $('vs').oninput = (e) => {
      s.sfx = +e.target.value;
      SND.setVol('sfx', s.sfx);
      save();
    };
    $('vs').onchange = () => SND.sfx('star', 1);
    $('calm').onchange = (e) => {
      s.calm = e.target.checked;
      W.calm(s.calm);
      save();
    };
    $('open').onchange = (e) => {
      s.open = e.target.checked;
      save();
    };
    document.querySelectorAll('[data-d]').forEach(
      (b) =>
        (b.onclick = () => {
          SND.sfx('tap');
          s.diff = b.dataset.d;
          save();
          document.querySelectorAll('[data-d]').forEach((q) => {
            q.classList.toggle('sel', q === b);
            q.setAttribute('aria-pressed', q === b);
          });
        }),
    );
    on('jn', () => joinIn(() => settings(back)));
    let sure = 0;
    const wipe = $('wipe'),
      calm = wipe.textContent;
    wipe.onclick = () => {
      if (!sure) {
        wipe.textContent = 'Tap again to erase stars, ranks, your notebook and your saved story';
        // stand down after five seconds, so a stray tap later can't erase anything
        sure = setTimeout(() => {
          sure = 0;
          wipe.textContent = calm;
        }, 5000);
        return;
      }
      clearTimeout(sure);
      const keep = D.set;
      D = blank();
      D.set = keep;
      save();
      title();
    };
  }
  function pauseMenu() {
    if (!S || mode.type === 'title' || busy || S.over || S.eventKey) return;
    const again = () => pauseMenu();
    show(
      `<h2>${CH[ci].title}</h2><p class="sub">${mode.type === 'daily' ? 'Daily challenge' : DIFF[S.diff].name}, turn ${S.gen} of ${CH[ci].gens}</p><div class="choices"><button class="choice" id="m1"><b>Field guide</b><span>How to play, eras, genes and sources</span></button><button class="choice" id="m6"><b>Researcher credentials</b><span>Badges, notebook and awards</span></button><button class="choice" id="m2"><b>Settings</b><span>Sound, calm mode, difficulty</span></button>${mode.type === 'daily' ? '' : '<button class="choice" id="m3"><b>Restart this era</b><span>Your stars, ranks and notebook are safe</span></button>'}${fsOk ? `<button class="choice" id="m5"><b>${document.fullscreenElement || document.webkitFullscreenElement ? 'Leave full screen' : 'Full screen'}</b></button>` : ''}<button class="choice" id="m4"><b>Quit to title</b><span>${mode.type === 'story' ? 'You can continue from the start of this era' : 'This attempt will not be saved'}</span></button></div>`,
      { close() {} },
    );
    on('m1', () => guide('play', again));
    on('m2', () => settings(again));
    on('m6', () => profile('ranks', again));
    on('m3', () => {
      startEra(ci);
      hide();
    });
    on('m4', title);
    on('m5', () => {
      fullscreen();
      hide();
    });
  }
  const fsOk = !inApp && (document.fullscreenEnabled || document.webkitFullscreenEnabled);
  function fullscreen() {
    try {
      const de = document.documentElement;
      const p =
        document.fullscreenElement || document.webkitFullscreenElement
          ? (document.exitFullscreen || document.webkitExitFullscreen).call(document)
          : (de.requestFullscreen || de.webkitRequestFullscreen).call(de);
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  }

  // ---------- title and menus ----------
  function newStory() {
    mode = { type: 'story', traits: [], ribbon: [], score: 0, stars: [], diff: D.set.diff };
    losses = 0;
    prologue();
  }
  function chooseDiff() {
    show(
      `<h2>How tough is nature?</h2><p class="sub">You can change this for each new story.</p><div class="choices">${[
        ['easy', 'Gentler nature, luckier cells. Good for younger players.'],
        ['normal', 'Plan ahead, or lose a few families.'],
        ['hard', 'Nature hits harder and luck is rare. Scores count 1.5 times.'],
      ]
        .map(
          ([k, d]) =>
            `<button class="choice ${D.set.diff === k ? 'sel' : ''}" data-d="${k}" aria-pressed="${D.set.diff === k}"><b>${DIFF[k].name}</b><span>${d}</span></button>`,
        )
        .join(
          '',
        )}</div>${D.run ? '<p class="sub">Starting a new story replaces your saved one.</p>' : ''}`,
      { close() {} },
    );
    document.querySelectorAll('[data-d]').forEach(
      (b) =>
        (b.onclick = () => {
          SND.sfx('tap');
          D.set.diff = b.dataset.d;
          save();
          newStory();
        }),
    );
  }
  function eraSelect() {
    show(
      `<h2>Eras</h2><p class="sub">Replay any era you have reached and go for 3 stars. No branch traits here.</p><div class="eras">${CH.map(
        (c, i) => {
          const un = D.set.open || i <= D.reach || D.best[c.key],
            b = D.best[c.key];
          return `<button class="era" data-e="${i}" ${un ? '' : 'disabled'}><span>${un ? geneBadge(c.need, 30) : iconSVG('lock', 26, '#5e5a4c')}</span><span><b>${c.title}</b><small>${b ? `${'★'.repeat(b.stars)}${'☆'.repeat(3 - b.stars)} ${b.score}` : un ? c.era : 'Reach it in the story'}</small></span></button>`;
        },
      ).join('')}</div>`,
      { wide: true, close() {} },
    );
    document.querySelectorAll('[data-e]').forEach(
      (b) =>
        (b.onclick = () => {
          SND.sfx('tap');
          mode = { type: 'practice', traits: [], ribbon: [], diff: D.set.diff };
          losses = 0;
          begin(+b.dataset.e);
        }),
    );
  }
  function title() {
    timers++;
    busy = false;
    hide();
    hideInspect();
    mode = { type: 'title' };
    closeScope();
    $('vig').classList.remove('risk');
    document.body.classList.remove('in-lab');
    document.body.classList.add('at-title');
    closeDrawer(true);
    const demo = ENG.startChapter(0, ENG.makeRng(5), { noEvents: true });
    for (let i = 0; i < 3; i++) ENG.stepGen(demo, 'grow');
    demo.cells.length = Math.min(demo.cells.length, 18);
    demo.cells.forEach((x) => {
      x.bad = false;
      x.parent = null;
    });
    demo.gen = 0;
    demo.over = null;
    S = demo;
    W.buildEra(demo, { title: true });
    SND.era('title');
    SND.setTension(0.1);
    const r = D.run;
    $('title').classList.remove('hidden');
    $('title').innerHTML =
      `<header><h1>Primordial</h1><p class="tag">Test ideas on phages. Solve 4 billion years of evolution.</p></header><nav class="menu">${r ? `<button class="ok" id="tc">Continue<small>${CH[r.ch].title}, ${DIFF[r.diff].name}</small></button>` : ''}
   <button class="${r ? 'tile' : 'ok'}" id="tn">${r ? iconSVG('play', 22, '#fff') + 'New story' : 'Enter the lab'}</button><button class="tile" id="td">${iconSVG('cal', 22, '#fff')}Daily</button><button class="tile" id="te">${iconSVG('lineage', 22, '#fff')}Eras</button><button class="tile" id="tg">${iconSVG('book', 22, '#fff')}Field guide</button><button class="tile" id="tt">${D.rank ? emblem(D.rank - 1, 24) : iconSVG('trophy', 22, '#fff')}Credentials</button><button class="tile" id="ts">${iconSVG('sound', 22, '#fff')}Settings</button>${r ? '' : `<button class="tile" id="tf">${iconSVG('target', 22, '#fff')}Difficulty</button>`}${inApp ? '' : '<button class="quiet" id="tj">Free and open source. Help build it</button>'}</nav>`;
    on('tc', () => {
      mode = {
        type: 'story',
        traits: r.traits || [],
        ribbon: r.ribbon || [],
        score: r.score || 0,
        stars: r.stars || [],
        diff: r.diff,
        lab: r.lab,
      };
      losses = 0;
      begin(r.ch);
    });
    on('tn', () => (r ? chooseDiff() : newStory()));
    on('tf', chooseDiff);
    on('td', dailyIntro);
    on('te', eraSelect);
    on('tg', () => guide());
    on('tt', () => profile());
    on('ts', () => settings());
    on('tj', () => joinIn());
  }

  // ---------- input & lifecycle ----------
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const open = !$('ov').classList.contains('hidden'),
      k = e.key.toLowerCase();
    if (scope) {
      if (k === 'escape') closeScope();
      else if (k === 'arrowright') look(scope.i + 1);
      else if (k === 'arrowleft') look(scope.i - 1);
      else if (k === 'tab') {
        const f = [...$('scope').querySelectorAll('button:not(:disabled)')],
          i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
      return;
    }
    if (k === 'escape') {
      if (!open && !docked() && !$('drawer').classList.contains('hidden')) closeDrawer();
      else open ? closeCard() : pauseMenu();
      return;
    }
    if (open && e.key === 'Tab') {
      const f = [...$('pop').querySelectorAll('button,input,summary')].filter((x) => !x.disabled);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && i === f.length - 1) {
        e.preventDefault();
        f[0].focus();
      }
      return;
    }
    if (e.target.tagName === 'INPUT') return;
    if (k === 'm') $('muteBtn').click();
    if (open || mode.type === 'title') return;
    if (k >= '1' && k <= '4' && !e.repeat) play(ACTS[k - 1][0]);
    if (k === 'r') report();
    if (k === 'g') guide();
    if (k === 'p') openDrawer();
  });
  ['pointerdown', 'keydown', 'touchend'].forEach((ev) =>
    document.addEventListener(ev, () => SND.unlock(), { capture: true, passive: true }),
  );
  document.addEventListener('visibilitychange', () => SND.sleep(document.hidden));
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  ['fullscreenchange', 'webkitfullscreenchange'].forEach((ev) =>
    document.addEventListener(ev, () => setTimeout(W.resize, 120)),
  );

  SND.setVol('music', D.set.music);
  SND.setVol('sfx', D.set.sfx);
  SND.setMuted(D.set.muted);
  drawMute();
  W.calm(D.set.calm);
  if (!W.webgl)
    show(
      `<h2>3D isn't available</h2><p>This browser can't show 3D graphics. WebGL may be turned off. Try a recent version of Safari, Chrome, Edge or Firefox.</p>`,
    );
  else {
    W.init($('cv'), inspect);
    title();
    W.start();
  }
  // Home-screen install and offline play on the web version
  if (!inApp && location.protocol === 'https:' && 'serviceWorker' in navigator)
    window.addEventListener('load', () =>
      navigator.serviceWorker.register('sw.js').catch(() => {}),
    );
  window.PRIMORDIAL = {
    get S() {
      return S;
    },
    get mode() {
      return mode;
    },
    get D() {
      return D;
    },
    startEra,
    play,
  };
})();
