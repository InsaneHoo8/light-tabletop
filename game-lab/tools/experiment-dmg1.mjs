/* Сравнение: обычный урон и у всех урон 1.

   node game-lab/tools/experiment-dmg1.mjs [партий]
*/

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const GAMES = Number(process.argv[2] || 1500);
const SEED = 800000;

function run(dmgOverride) {
  const original = D.CHARACTERS.map(function (c) { return c.dmg; });
  if (dmgOverride !== null) {
    for (const ch of D.CHARACTERS) ch.dmg = dmgOverride;
  }

  const wins = new Map();
  const plays = new Map();
  let done = 0;
  let rounds = 0;

  for (let i = 0; i < GAMES; i++) {
    const s = E.newGame({ count: 4, seed: SEED + i, styles: ['random', 'random', 'random', 'random'] });
    E.runBotsPick(s, -1);

    let guard = 0;
    while (!E.isOver(s) && guard++ < 3000) {
      const mv = E.botMove(s, 1);
      if (!mv) break;
      if (!E.apply(s, mv.action, mv.picks).ok) break;
    }

    for (const pl of s.players) plays.set(pl.name, (plays.get(pl.name) || 0) + 1);
    if (!E.isOver(s) || s.winner === null) continue;
    done++;
    rounds += s.round;
    wins.set(s.players[s.winner].name, (wins.get(s.players[s.winner].name) || 0) + 1);
  }

  D.CHARACTERS.forEach(function (c, i) { c.dmg = original[i]; });

  const rates = {};
  D.CHARACTERS.forEach(function (c) {
    const w = wins.get(c.name) || 0;
    const p = plays.get(c.name) || 0;
    rates[c.name] = p ? Number(((w / p) * 100).toFixed(1)) : 0;
  });

  const values = Object.values(rates);
  return {
    rates: rates,
    spread: Number((Math.max(...values) - Math.min(...values)).toFixed(1)),
    rounds: done ? Number((rounds / done).toFixed(1)) : 0,
    done: done
  };
}

const base = run(null);
const dmg1 = run(1);

const names = D.CHARACTERS.map(function (c) { return c.name; });
names.sort(function (a, b) { return base.rates[b] - base.rates[a]; });

console.log('партий: ' + base.done + ' и ' + dmg1.done);
console.log('длина: ' + base.rounds + ' и ' + dmg1.rounds + ' кругов');
console.log('разброс: ' + base.spread + ' и ' + dmg1.spread);
console.log('');
console.log('персонаж          обычный урон   урон 1   разница');
for (const name of names) {
  const a = base.rates[name];
  const b = dmg1.rates[name];
  console.log(name.padEnd(16) + String(a).padStart(9) + '%' + String(b).padStart(9) + '%' + String((b - a).toFixed(1)).padStart(10));
}
