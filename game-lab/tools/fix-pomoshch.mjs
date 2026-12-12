import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "{ id: 'pomoshch', name: 'Гуманитарная помощь', cost: 1, target: true, desc: 'четыре здоровья себе и по одному всем остальным'";
const neu = "{ id: 'pomoshch', name: 'Гуманитарная помощь', cost: 1, desc: 'четыре здоровья себе и по одному всем остальным'";

if (!s.includes(old)) throw new Error('не найдена гуманитарная помощь');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('карта: гуманитарная помощь без выбора цели');
