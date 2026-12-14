/* Ищем случаи, когда на начале хода артефакт взять нельзя без причины. */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

let badTook = 0;
let badSanction = 0;
let badSkip = 0;
let total = 0;
const samples = [];

for (let g = 0; g < 300; g++) {
  const s = E.newGame({ count: 4, seed: 700000 + g, styles: ['random', 'random', 'random', 'random'] });
  E.runBotsPick(s, -1);

  let guard = 0;
  let prevTurn = s.turn;

  while (!E.isOver(s) && guard++ < 3000) {
    const mv = E.botMove(s, 1);
    if (!mv) break;
    if (!E.apply(s, mv.action, mv.picks).ok) break;

    if (s.turn !== prevTurn && !E.isOver(s)) {
      prevTurn = s.turn;
      const p = s.players[s.turn];
      const canTake = !p.tookArtifact && !p.noTakeArtifacts && p.hand.length < p.artifactLimit;
      total++;

      if (p.tookArtifact) {
        badTook++;
        if (samples.length < 5) samples.push({ kind: 'tookArtifact', name: p.name, seed: 700000 + g });
      }
      if (p.noTakeArtifacts > 0) {
        badSanction++;
        if (samples.length < 5) samples.push({ kind: 'sanctions', name: p.name, seed: 700000 + g });
      }
      if (!canTake && !p.tookArtifact && !p.noTakeArtifacts) {
        badSkip++;
        if (samples.length < 5) samples.push({ kind: 'limit', name: p.name, hand: p.hand.length, limit: p.artifactLimit });
      }
    }
  }
}

console.log('начал ходов: ' + total);
console.log('с флагом «уже брал»: ' + badTook);
console.log('под санкциями: ' + badSanction);
console.log('упёрлись в лимит: ' + badSkip);
console.log('примеры: ' + JSON.stringify(samples));
