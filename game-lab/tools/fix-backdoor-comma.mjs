import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const bad = "'возвращает две способности из сброса в руку, не тратит ход', [{ t: 'returnAbility', n: 2 }], { freeAction: true })\n";
const good = "'возвращает две способности из сброса в руку, не тратит ход', [{ t: 'returnAbility', n: 2 }], { freeAction: true }),\n";

if (!s.includes(bad)) throw new Error('не найдена строка бэкдора');
s = s.replace(bad, good);
fs.writeFileSync(p, s, 'utf8');
console.log('запятая в списке восстановлена');
