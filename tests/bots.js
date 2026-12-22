// Automated players used to balance the game. `node tests/bots.js` prints win rates.
const E = require('../Primordial/Web/js/engine.js');
const { CH, startChapter, stepGen, resolveEvent, canAct, makeRng, odds, carriers, hostsWon } = E;
const spam = (a) => (S) => (canAct(S, a) ? a : 'grow');
const random = (S, r) => {
  const o = ['grow', 'share', 'mutate', 'shelter'].filter((a) => canAct(S, a));
  return o[Math.floor(r() * o.length)];
};
// A sensible human: build numbers, invest in finding the gene, spread it, shelter from big hits.
function smart(S) {
  const c = CH[S.ch],
    o = odds(S),
    n = S.cells.length,
    k = carriers(S),
    can = (a) => canAct(S, a);
  if (c.hosts) {
    const open = S.hosts.length - hostsWon(S);
    if (!open) return 'grow';
    if (c.carrier !== undefined && !CH[S.ch].startGenes.includes(c.carrier) && k < 2) {
      if (n >= 10 && can('mutate')) return 'mutate';
      return 'grow';
    }
    if (k < 7 && S.gen < c.gens - 4) return 'grow';
    if (o.share > 0.25 && can('share')) return 'share';
    if (o.strike > 0.5 && can('shelter') && S.gen + 1 < c.gens) return 'shelter';
    return 'grow';
  }
  // One healthy carrier is enough to stop gambling and spread it. Mend the colony if damage builds up.
  const bad = S.cells.filter((x) => x.bad).length / n;
  if (k >= 1) return bad > 0.3 && !c.clump && S.gen < c.gens - 2 && can('share') ? 'share' : 'grow';
  if (o.strike > 0.6 && S.gen + 1 < c.gens && can('shelter')) return 'shelter';
  if (S.gen < 1 || n < 8) return 'grow';
  const a = c.shareGene ? 'share' : 'mutate';
  return can(a) ? a : 'grow';
}
// Looks ahead by playing each option out many times with fresh dice: an estimate of the skill ceiling.
const clone = (S, seed) => ({
  ...S,
  rng: makeRng(seed),
  cells: S.cells.map((x) => ({ ...x, g: new Set(x.g), how: { ...x.how } })),
  hosts: S.hosts.map((h) => ({ ...h, g: new Set(h.g) })),
  hist: [...S.hist],
  stats: { ...S.stats, acts: { ...S.stats.acts } },
  eventSeen: [...S.eventSeen],
});
function expert(S, r) {
  let best = 'grow',
    bv = -1;
  for (const a of ['grow', 'share', 'mutate', 'shelter']) {
    if (!canAct(S, a)) continue;
    let v = 0;
    for (let i = 0; i < 24; i++) {
      const C = clone(S, (r() * 4e9) >>> 0);
      stepGen(C, a);
      while (!C.over) {
        if (C.eventKey) resolveEvent(C, 'b');
        stepGen(C, smart(C));
      }
      v += C.over === 'win' ? 1 + E.result(C).stars * 0.1 : 0;
    }
    if (v > bv) {
      bv = v;
      best = a;
    }
  }
  return best;
}
const BOTS = {
  expert,
  grow: spam('grow'),
  share: spam('share'),
  mutate: spam('mutate'),
  shelter: spam('shelter'),
  random,
  smart,
};
function play(i, bot, seed, opt) {
  const S = startChapter(i, makeRng(seed), opt),
    r = makeRng(seed ^ 0x55aa);
  let g = 0;
  while (!S.over) {
    if (S.eventKey) resolveEvent(S, r() < 0.5 ? 'a' : 'b');
    stepGen(S, BOTS[bot](S, r));
    if (++g > 50) throw Error('stuck');
  }
  return S;
}
function rate(i, bot, N = 1500, opt) {
  let w = 0,
    st = [0, 0, 0, 0];
  for (let s = 0; s < N; s++) {
    const S = play(i, bot, s * 7919 + 13, opt);
    if (S.over === 'win') w++;
    st[E.result(S).stars]++;
  }
  return { win: w / N, stars: st.map((x) => x / N) };
}
module.exports = { BOTS, play, rate };
// node tests/bots.js [era key] [difficulty]; run eras in parallel, for example:
//   for e in soup swap nitro oxygen merger together land today; do node tests/bots.js $e & done; wait
if (require.main === module) {
  const p = (x) => (x * 100).toFixed(0).padStart(4) + '%',
    [, , era, diff = 'normal'] = process.argv;
  const check = (what, name, valid) => {
    if (valid.includes(name)) return;
    console.error(`Unknown ${what} "${name}". Use one of: ${valid.join(', ')}`);
    process.exit(1);
  };
  if (era)
    check(
      'era',
      era,
      CH.map((c) => c.key),
    );
  check('difficulty', diff, Object.keys(E.DIFF));
  CH.forEach((c, i) => {
    if (era && era !== c.key) return;
    const x = rate(i, 'expert', 120, { diff });
    const o = Object.keys(BOTS)
      .filter((b) => b !== 'expert')
      .map((b) => b + p(rate(i, b, 600, { diff }).win));
    console.log(
      diff.padEnd(7),
      c.key.padEnd(9),
      'expert' + p(x.win),
      o.join(' '),
      ' expert stars',
      x.stars.slice(1).map(p).join(''),
    );
  });
}
