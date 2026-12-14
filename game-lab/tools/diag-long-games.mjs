/* Ищем незавершающиеся партии и смотрим, растут ли они или стоят. */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

for (let i = 0; i < 200; i++) {
  const seed = 300000 + i;
  const s = E.newGame({ count: 4, seed: seed });
  E.runBotsPick(s, -1);

  let guard = 0;
  let lastRound = 0;
  let stuck = 0;

  while (!E.isOver(s) && guard++ < 6000) {
    const mv = E.botMove(s, 1);
    if (!mv) break;
    if (!E.apply(s, mv.action, mv.picks).ok) break;
    if (s.round === lastRound) stuck++; else { lastRound = s.round; stuck = 0; }
  }

  if (!E.isOver(s)) {
    console.log('сид ' + seed + ': не закончилась за ' + guard + ' действий, круг ' + s.round +
      ', живых ' + s.players.filter(function (p) { return p.alive; }).length);
    console.log('  здоровье: ' + s.players.map(function (p) { return p.name + ' ' + (p.alive ? p.hp : 'выбыл'); }).join(', '));
  }
}
