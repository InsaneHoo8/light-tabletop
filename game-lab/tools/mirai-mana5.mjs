import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "world: 'cyber', hp: 25, dmg: 2, mental: 5, mana: 4, handLimit: 4";
const neu = "world: 'cyber', hp: 25, dmg: 2, mental: 5, mana: 5, handLimit: 4";

if (!s.includes(old)) throw new Error('не найдены характеристики Мирай');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('Мирай: энергия 5');
