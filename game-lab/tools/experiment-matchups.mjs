/* Матрица матчапов: дуэли всех пар персонажей.

   node game-lab/tools/experiment-matchups.mjs [партий на пару]
*/

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const PER_PAIR = Number(process.argv[2] || 200);
const NOISE = process.argv[3] === undefined ? 0.2 : Number(process.argv[3]);
const chars = D.CHARACTERS;

function duel(idA, idB, seed) {
  const s = E.newGame({ count: 2, seed: seed, chars: [idA, idB], humanIdx: -1 });
  E.runBotsPick(s, -1);

  let guard = 0;
  while (!E.isOver(s) && guard++ < 4000) {
    const mv = E.botMove(s, NOISE);
    if (!mv) break;
    if (!E.apply(s, mv.action, mv.picks).ok) break;
  }

  if (!E.isOver(s) || s.winner === null || s.winner === undefined) return 0.5;
  return s.winner === 0 ? 1 : 0;
}

let seed = 1200000;
const rows = [];

for (let i = 0; i < chars.length; i++) {
  rows.push({ name: chars[i].name, vs: {}, total: 0, games: 0 });
}

for (let i = 0; i < chars.length; i++) {
  for (let j = i + 1; j < chars.length; j++) {
    let winsA = 0;
    let played = 0;

    for (let k = 0; k < PER_PAIR; k++) {
      const flip = k % 2 === 1;
      const r = flip ? duel(chars[j].id, chars[i].id, seed++) : duel(chars[i].id, chars[j].id, seed++);
      if (r === 0.5) continue;
      played++;
      winsA += flip ? 1 - r : r;
    }

    const rateA = played ? winsA / played : 0.5;
    rows[i].vs[chars[j].name] = rateA;
    rows[j].vs[chars[i].name] = 1 - rateA;
    rows[i].total += rateA; rows[i].games++;
    rows[j].total += 1 - rateA; rows[j].games++;
  }
}

console.log('дуэлей на пару: ' + PER_PAIR + ', случайность ходов: ' + NOISE);
console.log('');
console.log('персонаж'.padEnd(16) + 'среднее   лучший матч                 худший матч');
rows
  .slice()
  .sort(function (a, b) { return b.total / b.games - a.total / a.games; })
  .forEach(function (r) {
    const entries = Object.entries(r.vs).sort(function (a, b) { return b[1] - a[1]; });
    const best = entries[0];
    const worst = entries[entries.length - 1];
    console.log(
      r.name.padEnd(16) +
      (Math.round(r.total / r.games * 100) + '%').padStart(7) + '   ' +
      (best[0] + ' ' + Math.round(best[1] * 100) + '%').padEnd(26) +
      worst[0] + ' ' + Math.round(worst[1] * 100) + '%'
    );
  });

/* пары с самым сильным перекосом */
console.log('');
console.log('самые односторонние пары:');
const pairs = [];
for (let i = 0; i < chars.length; i++) {
  for (let j = i + 1; j < chars.length; j++) {
    const r = rows[i].vs[chars[j].name];
    pairs.push({ a: chars[i].name, b: chars[j].name, r: r });
  }
}
pairs.sort(function (x, y) { return Math.abs(y.r - 0.5) - Math.abs(x.r - 0.5); }).slice(0, 10).forEach(function (p) {
  const strong = p.r >= 0.5 ? p.a : p.b;
  const weak = p.r >= 0.5 ? p.b : p.a;
  const rate = Math.round(Math.max(p.r, 1 - p.r) * 100);
  console.log('  ' + strong + ' > ' + weak + ': ' + rate + '%');
});
