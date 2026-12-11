import fs from 'node:fs';

/* Перегрузка сингулярности: массовая часть без выбранной цели */
const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "[{ t: 'dmg', who: 'target', n: 8 }, { t: 'dmg', who: 'others', n: 2 }, { t: 'dmg', who: 'self', n: 2, pierce: true }]";
const neu = "[{ t: 'dmg', who: 'target', n: 8 }, { t: 'dmg', who: 'othersNotTarget', n: 2 }, { t: 'dmg', who: 'self', n: 2, pierce: true }]";

if (!s.includes(old)) throw new Error('не найдены эффекты сингулярности');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('карта: массовая часть не бьёт выбранную цель');
