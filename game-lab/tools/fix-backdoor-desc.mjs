import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "'возвращает две способности из сброса в руку, не тратит ход'";
const neu = "'возвращает до двух способностей из сброса в руку, но не выше лимита руки; не тратит ход'";

if (!s.includes(old)) throw new Error('не найдено описание бэкдора');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('описание бэкдора уточнено');
