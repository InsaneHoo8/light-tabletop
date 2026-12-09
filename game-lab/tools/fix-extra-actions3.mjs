import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  if (p.extraActions > 0) {
    p.extraActions--;
    return;
  }`;

const neu = `  if (p.extraActions > 0) {
    p.extraActions--;
    /* пока остались неистраченные действия — ход продолжается */
    if (p.extraActions > 0) return;
  }`;

if (!s.includes(old)) throw new Error('не найден блок дополнительных действий');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('движок: ход заканчивается сразу после последнего дополнительного действия');
