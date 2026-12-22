// node --test tests/agent.test.js
const test = require('node:test'),
  assert = require('node:assert'),
  vm = require('node:vm'),
  fs = require('node:fs'),
  path = require('node:path');
const E = require('../Primordial/Web/js/engine.js'),
  A = require('../Primordial/Web/js/agent.js'),
  { BOTS } = require('./bots.js');
const web = path.join(__dirname, '../Primordial/Web'),
  read = (f) => fs.readFileSync(path.join(web, f), 'utf8');
const C = vm.runInNewContext(
  read('js/content.js') +
    ';({LAB,CASE,FIGS,IMG,OPT_ICON,PLAN,BOT,NOTES,RANK_TEXT,TROPHIES,STORY,SOURCES})',
);

// play whole games with several kinds of player and collect everything the agent says
function sessions(per) {
  const all = [];
  const known = Object.fromEntries(E.CH.map((c) => [c.key, 1]));
  for (let i = 0; i < E.CH.length; i++)
    for (const bot of ['smart', 'random', 'grow', 'mutate', 'share'])
      for (let s = 0; s < per; s++) {
        const S = E.startChapter(i, E.makeRng(s * 97 + i), {
            diff: ['easy', 'normal', 'hard'][s % 3],
          }),
          r = E.makeRng(s + 5),
          acts = [],
          said = [];
        let mem = A.fresh();
        const look = (rep, prevStrike) => {
          const v = A.view(E, S, { rep, prevStrike, acts, known, novice: i === 0 && s % 2 === 0 }),
            o = A.observe(v, mem);
          mem = o.mem;
          said.push({ gen: S.gen, id: o.id, notes: o.notes, v });
        };
        look(null, 0);
        while (!S.over) {
          if (S.eventKey) {
            const p = E.odds(S).strike,
              q = E.resolveEvent(S, r() < 0.5 ? 'a' : 'b');
            look(q.rep, p);
          }
          const p = E.odds(S).strike,
            a = BOTS[bot](S, r);
          const rep = E.stepGen(S, a);
          acts.push(a);
          look(rep, p);
        }
        all.push({ era: E.CH[i].key, said });
      }
  return all;
}
const ALL = sessions(30);

test('every rule fires in real games, and every field note can be earned', () => {
  const ids = new Set(ALL.flatMap((g) => g.said.map((x) => x.id))),
    notes = new Set(ALL.flatMap((g) => g.said.flatMap((x) => x.notes)));
  for (const r of A.RULES) assert.ok(ids.has(r.id), `${r.id} never fires`);
  assert.deepEqual([...notes].sort(), Object.keys(C.NOTES).sort());
});
test('The agent never repeats a remark before its cooldown is over', () => {
  const cool = Object.fromEntries(A.RULES.map((r) => [r.id, r.cool]));
  for (const g of ALL) {
    const last = {};
    for (const x of g.said) {
      if (!x.id) continue;
      if (x.id in last)
        assert.ok(x.gen - last[x.id] >= cool[x.id], `${x.id} again after ${x.gen - last[x.id]}`);
      last[x.id] = x.gen;
    }
  }
});
test('The agent is pure: same input, same answer, and nothing is modified', () => {
  const S = E.startChapter(0, E.makeRng(3));
  E.stepGen(S, 'grow');
  const v = A.view(E, S, { acts: ['grow'] }),
    mem = A.fresh(),
    a = JSON.stringify([v, mem]);
  assert.deepEqual(A.observe(v, mem), A.observe(v, mem));
  assert.equal(JSON.stringify([v, mem]), a);
});
test('The agent has words for every rule and era, asks questions, and names the best button only on Explorer', () => {
  const buttons = /\b(Grow|Share|Shelter)\b/;
  for (const r of A.RULES) {
    const l = C.BOT[r.id];
    assert.ok(l, r.id);
    const lines = l.by
      ? E.CH.map((c) => {
          assert.ok(l.by[c.key], r.id + c.key);
          return l.by[c.key];
        }).concat(
          E.CH.map((c) => {
            assert.ok(C.CASE[c.key][r.id], r.id + c.key);
            return C.CASE[c.key][r.id];
          }),
        )
      : [l.t];
    for (const t of lines)
      if (!/^teach|^empty/.test(r.id))
        assert.ok(!buttons.test(t), `${r.id} gives the answer away: ${t}`);
    if (r.id !== 'teachTap') for (const t of lines) assert.match(t, /\?/, r.id);
    if (l.by && l.easy) for (const c of E.CH) assert.ok(l.easy[c.key]);
  }
});
test('ranks: one per milestone, never lost, and not reachable by opening every era', () => {
  const prog = (n, ok = 0, three = 0) =>
    A.progress(E, {
      best: Object.fromEntries(
        E.CH.slice(0, n).map((c, i) => [c.key, { stars: i < three ? 3 : 1 }]),
      ),
      lab: {
        found: Object.fromEntries(E.CH.slice(0, n).map((c) => [c.key, 1])),
        ok: Object.fromEntries(E.CH.slice(0, ok).map((c) => [c.key, 1])),
      },
    });
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => A.rank(prog(n))),
    [0, 1, 2, 3, 4, 4, 5, 6, 6],
  );
  assert.equal(A.rank(prog(8, 6, 0)), 6);
  assert.equal(A.rank(prog(8, 5, 1)), 6);
  assert.equal(A.rank(prog(8, 6, 1)), 7);
  assert.equal(A.rank(prog(0), 5), 5);
  assert.equal(A.rank(A.progress(E, { best: {}, set: { open: true }, reach: 7 })), 0);
  assert.equal(
    A.rank(A.progress(E, { best: { soup: { stars: 3 } } })),
    0,
    'an old save without a notebook still loads',
  );
  assert.deepEqual(
    A.RANKS.map((r) => r.id),
    Object.keys(C.RANK_TEXT),
  );
  assert.equal(A.RANKS.length, 7);
});
test('every classic experiment has one supported answer and an explanation for each other one', () => {
  assert.deepEqual(
    Object.keys(C.LAB),
    E.CH.map((c) => c.key),
  );
  const one = (o) => {
    assert.equal(o.filter((x) => x[1]).length, 1);
    o.filter((x) => !x[1]).forEach((x) => assert.ok(x[2] && x[2].length > 20, x[0]));
  };
  for (const [k, L] of Object.entries(C.LAB)) {
    assert.ok(L.v.length >= 2, k);
    L.v.forEach((v) => {
      assert.equal(v.opts.length, 3);
      one(v.opts);
      assert.match(v.q, /\?$/);
    });
    const [q, ...a] = L.read;
    assert.match(q, /\?$/);
    assert.equal(a.filter((x) => x[1]).length, 1);
    assert.ok(C.FIGS[L.fig], k);
    assert.ok(L.src && L.found && L.edge && L.link && L.name);
    assert.ok(E.EDGES[k], k);
  }
  one(C.PLAN.opts);
});
test('random wobble in the example numbers never changes what the bars say', () => {
  for (const [k, L] of [...Object.entries(C.LAB), ...Object.entries(C.CASE)])
    for (const a of L.chart.bars)
      for (const b of L.chart.bars)
        if (a[1] > b[1] * 1.25 + 3)
          assert.ok(a[1] * (1 - a[2]) > b[1] * (1 + b[2]), `${k}: ${a[0]} and ${b[0]}`);
});
test('every phage era has a figure and a dilemma, and both strategies are right under some conditions', () => {
  assert.deepEqual(
    Object.keys(C.CASE),
    E.CH.map((c) => c.key),
  );
  for (const [k, L] of Object.entries(C.CASE)) {
    assert.ok(C.FIGS[L.fig] && (!L.res || C.FIGS[L.res]), k);
    for (const f of ['era', 'title', 'name', 'concept', 'found', 'link', 'src'])
      assert.ok(L[f], k + f);
    assert.equal(L.v.length, 2);
    for (const v of L.v) {
      assert.equal(v.opts.length, 2);
      assert.equal(v.opts.filter((o) => o[1]).length, 1);
      assert.match(v.q, /\?$/);
      for (const o of v.opts) {
        assert.ok(o[3], o[0]);
        assert.ok(C.OPT_ICON[o[0]], o[0]);
        if (!o[1]) assert.ok(o[2].length > 20, o[0]);
      }
    }
    if (k !== 'today') {
      const right = L.v.map((v) => v.opts.find((o) => o[1])[0]);
      assert.notEqual(right[0], right[1], k + ': the conditions should change the answer');
    }
    const [q, ...a] = L.read;
    assert.match(q, /\?$/);
    assert.equal(a.filter((x) => x[1]).length, 1);
  }
});
test('figures: every file exists, is cached offline, has labels inside the picture and says what it gets wrong', () => {
  const sw = read('sw.js');
  const cached = vm.runInNewContext(sw + ';FILES', { self: { addEventListener() {} } });
  for (const f of cached)
    if (f !== './')
      assert.ok(
        fs.existsSync(path.join(web, f)),
        f + ' is in sw.js but missing, which would break the whole offline install',
      );
  for (const f of fs.readdirSync(path.join(web, C.IMG)))
    assert.ok(cached.includes(C.IMG + f), f + ' is not cached');
  for (const [k, F] of Object.entries(C.FIGS)) {
    assert.ok(cached.includes(C.IMG + F.file), k);
    assert.ok(F.alt && F.name && F.off.length > 40, k);
    assert.ok(F.spots.length >= 5);
    for (const [x, y, t, d] of F.spots)
      assert.ok(x > 2 && x < 98 && y > 2 && y < 98 && t && d, k + t);
  }
  for (let i = 1; i <= A.RANKS.length; i++) assert.ok(cached.includes(`${C.IMG}badge_${i}.png`));
});
test('nothing in the game calls out to the network, and every script is cached for offline play', () => {
  const html = read('index.html'),
    sw = read('sw.js');
  for (const [, f] of html.matchAll(/<script src="([^"]+)"/g))
    assert.ok(sw.includes(`'${f}'`), f + ' missing from sw.js');
  for (const f of fs.readdirSync(path.join(web, 'js'))) {
    const code = read('js/' + f).replace(/^\s*\/\/.*$/gm, '');
    assert.ok(!/\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|import\(/.test(code), f);
    if (f === 'agent.js' || f === 'engine.js')
      assert.ok(!/Math\.random|Date\.now|document\./.test(code), f + ' must stay pure');
  }
});

test('every journal article in the source list has a DOI, listed once', () => {
  const papers = C.SOURCES.filter((s) => /\(\d{4}\)/.test(s) && !/University Press/.test(s)),
    dois = papers.map((s) => (s.match(/ doi:(10\.\d{4,}\/\S+)$/) || [])[1]);
  assert.ok(papers.length >= 34);
  papers.forEach((s, i) => assert.ok(dois[i], `no DOI: ${s}`));
  assert.strictEqual(new Set(dois).size, dois.length);
});

test('the game never links to another website, as the privacy page promises', () => {
  const code = ['index.html', ...fs.readdirSync(path.join(web, 'js')).map((f) => 'js/' + f)]
    .map(read)
    .join('\n');
  assert.ok(!/<a\b|window\.open|location\.(href|assign|replace)/.test(code));
});

test('every [icon] in the story text exists', () => {
  const { GCOL, ICONS } = vm.runInNewContext(read('js/icons.js') + ';({GCOL,ICONS})'),
    text = read('js/content.js').replace(/^\s*\/\/.*$/gm, ''),
    names = [...text.matchAll(/\[(\w+)\]/g)].map((m) => m[1]),
    wrong = names.filter((n) => !Object.hasOwn(GCOL, n) && !Object.hasOwn(ICONS, n));
  assert.ok(names.length > 0);
  assert.deepStrictEqual([...new Set(wrong)], [], 'unknown icon names');
});
