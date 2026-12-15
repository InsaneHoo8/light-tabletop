import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "world: 'space', hp: 27, dmg: 1, mental: 6, mana: 6, handLimit: 5, artifactLimit: 999, passive: 'Артефакты чужих миров стоят на одну менталку меньше.', shieldCap: 5,";
const neu = "world: 'space', hp: 25, dmg: 1, mental: 6, mana: 6, handLimit: 5, artifactLimit: 999, passive: 'Артефакты чужих миров стоят на одну менталку меньше.', shieldCap: 5,";

if (!s.includes(old)) throw new Error('не найдена строка Омниса');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('омнис: 25 хп');
