/* Воспроизводим первый попавшийся случай: на начале хода флаг «уже брал». */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

for (let g = 0; g < 40; g++) {
  const seed = 700000 + g;
  const s = E.newGame({ count: 4, seed: seed, styles: ['random', 'random', 'random', 'random'] });
  E.runBotsPick(s, -1);

  let guard = 0;
  let prevTurn = s.turn;
  const log = [];

  while (!E.isOver(s) && guard++ < 3000) {
    const mv = E.botMove(s, 1);
    if (!mv) break;
    const res = E.apply(s, mv.action, mv.picks);
    if (!res.ok) break;

    log.push({ turn: s.turn, text: res.text });

    if (s.turn !== prevTurn && !E.isOver(s)) {
      prevTurn = s.turn;
      const p = s.players[s.turn];
      if (p.tookArtifact || p.noTakeArtifacts > 0) {
        console.log('СИД ' + seed + ', ход ' + p.name + ', took=' + p.tookArtifact + ', sanction=' + p.noTakeArtifacts);
        console.log('последние события:');
        log.slice(-6).forEach(function (l) { console.log('  [' + l.turn + '] ' + l.text.slice(0, 160)); });
        process.exit(0);
      }
    }
  }
}
console.log('не нашли');
