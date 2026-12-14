/* Матчапы вчетвером: как винрейт персонажа меняется, когда за столом есть конкретный соперник.

   node game-lab/tools/experiment-matchups4.mjs [партий]
*/

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const GAMES = Number(process.argv[2] || 3000);
const SEED = 1500000;

const names = D.CHARACTERS.map(function (c) { return c.name; });

/* wins[A] — победы A; winWith[A][B] — победы A в партиях, где был B */
const wins = {};
const plays = {};
const winWith = {};
const playsWith = {};

for (const a of names) {
  wins[a] = 0; plays[a] = 0;
  winWith[a] = {}; playsWith[a] = {};
  for (const b of names) { winWith[a][b] = 0; playsWith[a][b] = 0; }
}

for (let i = 0; i < GAMES; i++) {
  const s = E.newGame({ count: 4, seed: SEED + i, styles: ['random', 'random', 'random', 'random'] });
  E.runBotsPick(s, -1);

  let guard = 0;
  while (!E.isOver(s) && guard++ < 4000) {
    const mv = E.botMove(s, 1);
    if (!mv) break;
    if (!E.apply(s, mv.action, mv.picks).ok) break;
  }

  if (!E.isOver(s) || s.winner === null) continue;

  const lineup = s.players.map(function (p) { return p.name; });
  for (const a of lineup) {
    plays[a]++;
    if (s.players[s.winner].name === a) wins[a]++;
    for (const b of lineup) {
      if (b === a) continue;
      playsWith[a][b]++;
      if (s.players[s.winner].name === a) winWith[a][b]++;
    }
  }
}

function pct(w, p) { return p ? w / p * 100 : 0; }

console.log('партий: ' + GAMES);
console.log('');
console.log('персонаж        общий   лучший соперник               худший соперник');
const summary = names.map(function (a) {
  return { name: a, rate: pct(wins[a], plays[a]) };
}).sort(function (x, y) { return y.rate - x.rate; });

const rows = [];

for (const r of summary) {
  const a = r.name;
  const entries = names.filter(function (b) { return b !== a; }).map(function (b) {
    return { b: b, diff: pct(winWith[a][b], playsWith[a][b]) - r.rate, rate: pct(winWith[a][b], playsWith[a][b]), n: playsWith[a][b] };
  }).sort(function (x, y) { return y.diff - x.diff; });

  const best = entries[0];
  const worst = entries[entries.length - 1];

  rows.push({ a: a, base: r.rate, best: best, worst: worst, entries: entries });

  console.log(
    a.padEnd(15) +
    (Math.round(r.rate) + '%').padStart(6) + '   ' +
    (best.b + ' ' + (best.diff >= 0 ? '+' : '') + Math.round(best.diff) + ' (' + Math.round(best.rate) + '%)').padEnd(30) +
    worst.b + ' ' + (worst.diff >= 0 ? '+' : '') + Math.round(worst.diff) + ' (' + Math.round(worst.rate) + '%)'
  );
}

console.log('');
console.log('самые сильные влияния (насколько меняется винрейт при появлении соперника):');
const effects = [];
for (const r of rows) {
  for (const e of r.entries) {
    effects.push({ a: r.a, b: e.b, diff: e.diff, rate: e.rate, n: e.n });
  }
}
effects.sort(function (x, y) { return Math.abs(y.diff) - Math.abs(x.diff); }).slice(0, 14).forEach(function (e) {
  const sign = e.diff >= 0 ? '+' : '';
  console.log('  ' + e.a.padEnd(15) + ' при ' + e.b.padEnd(15) + ' ' + sign + Math.round(e.diff) + ' пункта (винрейт ' + Math.round(e.rate) + '%, партий ' + e.n + ')');
});
