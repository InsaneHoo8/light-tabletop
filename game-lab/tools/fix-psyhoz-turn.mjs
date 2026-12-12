import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  if ((s.pendingDeck && s.pendingDeck.actor === p.idx) ||
      (s.pendingChoice && s.pendingChoice.actor === p.idx) ||
      (s.pendingDiscard && s.pendingDiscard.actor === p.idx)) {`;

const neu = `  if ((s.pendingDeck && s.pendingDeck.actor === p.idx) ||
      (s.pendingChoice && s.pendingChoice.actor === p.idx) ||
      (s.pendingDiscard && s.pendingDiscard.actor === p.idx) ||
      (s.pendingPsyhoz && s.pendingPsyhoz.actor === p.idx)) {`;

if (!s.includes(old)) throw new Error('не найдено условие удержания хода');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('ход держится, пока очередь психоза не разобрана');
