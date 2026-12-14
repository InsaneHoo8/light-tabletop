/* Ищем случаи: на начале хода игрока под пропуском есть снимающая карта, но выбора нет. */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

function hasPurgeAvailable(p) {
  if (p.noAbilities === 0) {
    for (const ab of p.abilities) {
      const lists = ab.modes ? ab.modes.map(function (m) { return m.ops || []; }) : [ab.ops || []];
      const has = lists.some(function (ops) { return ops.some(function (o) { return o.t === 'purge'; }); });
      if (has && p.mana >= (ab.cost || 0)) return true;
    }
  }
  if (p.noArtifacts === 0) {
    for (const id of p.hand) {
      const art = E.artifactById(id);
      if (!(art.ops || []).some(function (o) { return o.t === 'purge'; })) continue;
      const pay = art.world === p.world ? 0 : (art.mentalCost || art.cost);
      if (p.mental >= pay) return true;
    }
  }
  return false;
}

let found = 0;
let checked = 0;

for (let g = 0; g < 300; g++) {
  const s = E.newGame({ count: 4, seed: 810000 + g, humanIdx: 0 });
  E.runBotsPick(s, -1);

  let guard = 0;
  let prevTurn = s.turn;
  while (!E.isOver(s) && guard++ < 2000) {
    const mv = E.botMove(s, 1);
    if (!mv) break;
    if (!E.apply(s, mv.action, mv.picks).ok) break;

    if (s.turn !== prevTurn && !E.isOver(s)) {
      prevTurn = s.turn;
      const p = s.players[s.turn];
      if (p.skipNext > 0 && !s.pendingSkip) {
        checked++;
        if (hasPurgeAvailable(p)) {
          found++;
          console.log('сид ' + (810000 + g) + ': ' + p.name + ' под пропуском, карта есть, выбора нет');
          console.log('  способности: ' + p.abilities.map(function (a) { return a.name; }).join(', '));
          console.log('  артефакты: ' + p.hand.map(function (id) { return E.artifactById(id).name; }).join(', '));
          if (found >= 5) process.exit(0);
        }
      }
    }
  }
}

console.log('проверено начал под пропуском: ' + checked + ', случаев без выбора: ' + found);
