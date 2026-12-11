import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `  s.events = events;
  checkWinner(s);`;

const neu = `  /* если карта оставила выбор за игроком, ход не передаём */
  if ((s.pendingDeck && s.pendingDeck.actor === p.idx) ||
      (s.pendingChoice && s.pendingChoice.actor === p.idx) ||
      (s.pendingDiscard && s.pendingDiscard.actor === p.idx)) {
    s.events = events;
    return { ok: true, text: events.join(' ') };
  }

  s.events = events;
  checkWinner(s);`;

if (!s.includes(anchor)) throw new Error('не найдено место перед концом хода');
s = s.replace(anchor, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('движок: ход держится, пока игрок выбирает');
