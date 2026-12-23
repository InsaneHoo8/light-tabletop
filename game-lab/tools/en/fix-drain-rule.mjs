import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = "[/^(.+) забирает (\\d+) здоровья у (.+)\\. Осталось (\\d+) из (\\d+)\\.$/, '$1 drains $2 health from $3. $4 of $5 left.'],";
const neu = "[/^(.+) забирает (\\d+) здоровья у (.+)\\.$/, '$1 drains $2 health from $3.'],";
if (!s.includes(old)) throw new Error('не найдено правило кражи здоровья');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('правило кражи здоровья исправлено');
