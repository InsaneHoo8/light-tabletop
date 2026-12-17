import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "world: 'fantasy', hp: 24, dmg: 2, mental: 3, mana: 3, handLimit: 3, artifactLimit: 999, passive: 'При 12 здоровья и меньше получает на 1 больше лечения, при 9 и меньше наносит на 1 больше урона.', shieldCap: 5,";
const neu = "world: 'fantasy', hp: 25, dmg: 2, mental: 3, mana: 3, handLimit: 3, artifactLimit: 999, passive: 'При 12 здоровья и меньше получает на 1 больше лечения, при 9 и меньше наносит на 1 больше урона.', shieldCap: 5,";

if (!s.includes(old)) throw new Error('не найдена строка Грога');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('грог: 25 хп');
