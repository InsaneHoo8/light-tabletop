import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

/* Смотрим, что делают боты в дуэли: два последних игрока */
function run(seed) {
  const s = E.newGame({ count: 4, seed: seed, chars: ['hrom', 'grog', 'lyusya', 'mag'], humanIdx: -1 });
  E.runBotsPick(s, -1);
  let guard = 0;
  const counts = {};
  const samples = [];
  while (!E.isOver(s) && guard++ < 2000) {
    const alive = s.players.filter(function (p) { return p.alive; });
    const p = s.players[s.turn];
    const mv = E.botMove(s, 0);
    if (!mv) { break; }
    if (alive.length === 2 && mv.action !== 'take') {
      const key = mv.action;
      counts[key] = (counts[key] || 0) + 1;
      if (samples.length < 14 && mv.action !== 'attack') {
        samples.push('ход ' + s.round + ': ' + p.name + ' ' + mv.action + ' ' + JSON.stringify(mv.picks || {}) +
          ' | рука ' + p.hand.length + ' эн ' + p.mana + ' мен ' + p.mental + ' спос ' + p.abilities.length);
      }
    }
    const r = E.apply(s, mv.action, mv.picks || {});
    if (!r.ok) { console.log('отказ: ' + r.text + ' ' + JSON.stringify(mv)); break; }
  }
  return { counts: counts, samples: samples, rounds: s.round };
}

for (const seed of [101, 202, 303]) {
  const res = run(seed);
  console.log('=== сид ' + seed + ', кругов ' + res.rounds + ': ' + JSON.stringify(res.counts));
  res.samples.forEach(function (x) { console.log('  ' + x); });
}
