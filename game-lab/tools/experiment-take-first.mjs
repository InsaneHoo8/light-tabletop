/* Сравнение двух политик ботов на одинаковых сидах, как в отчётах симуляций:
   - обычная игра;
   - перед основным действием бот всегда берёт артефакт из колоды.

   node game-lab/tools/experiment-take-first.mjs [партий]
*/

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/game-data.js');

const GAMES = Number(process.argv[2] || 1500);
const SEED = 800000;

function run(takeFirst) {
  const wins = new Map();
  const plays = new Map();
  let done = 0;
  let rounds = 0;

  for (let i = 0; i < GAMES; i++) {
    const s = E.newGame({
      count: 4,
      seed: SEED + i,
      styles: ['random', 'random', 'random', 'random']
    });
    E.runBotsPick(s, -1);

    let guard = 0;
    while (!E.isOver(s) && guard++ < 3000) {
      const p = s.players[s.turn];

      if (takeFirst && !p.tookArtifact && (s.deck.length || s.oldDiscard.length) && p.hand.length < p.artifactLimit) {
        const takeRes = E.apply(s, 'take', {});
        if (takeRes.ok) continue;
      }

      const mv = E.botMove(s, 1);
      if (!mv) break;
      const res = E.apply(s, mv.action, mv.picks);
      if (!res.ok) break;
    }

    for (const pl of s.players) plays.set(pl.name, (plays.get(pl.name) || 0) + 1);
    if (!E.isOver(s) || s.winner === null) continue;
    done++;
    rounds += s.round;
    const winner = s.players[s.winner].name;
    wins.set(winner, (wins.get(winner) || 0) + 1);
  }

  const rates = {};
  for (const ch of D.CHARACTERS) {
    const w = wins.get(ch.name) || 0;
    const p = plays.get(ch.name) || 0;
    rates[ch.name] = p ? Number(((w / p) * 100).toFixed(1)) : 0;
  }

  const values = Object.values(rates);
  return {
    rates,
    spread: Number((Math.max(...values) - Math.min(...values)).toFixed(1)),
    rounds: done ? Number((rounds / done).toFixed(1)) : 0,
    done
  };
}

const base = run(false);
const takeFirst = run(true);

const names = D.CHARACTERS.map(function (c) { return c.name; });
names.sort(function (a, b) { return takeFirst.rates[b] - takeFirst.rates[a]; });

console.log('партий: ' + base.done + ' и ' + takeFirst.done);
console.log('средняя длина: ' + base.rounds + ' и ' + takeFirst.rounds + ' кругов');
console.log('разброс: ' + base.spread + ' и ' + takeFirst.spread);
console.log('');
console.log('персонаж            обычные   берут артефакт   разница');
for (const name of names) {
  const a = base.rates[name];
  const b = takeFirst.rates[name];
  console.log(name.padEnd(18) + String(a).padStart(7) + '%' + String(b).padStart(14) + '%' + String((b - a).toFixed(1)).padStart(10));
}
