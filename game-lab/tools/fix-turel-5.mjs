import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = "{ id: 'turel', name: 'Плазменная турель', cost: 3, desc: 'по три урона обоим соседям', ops: [{ t: 'dmg', who: 'neighbors', n: 3 }] },";
const neu = "{ id: 'turel', name: 'Плазменная турель', cost: 3, desc: 'по пять урона обоим соседям', ops: [{ t: 'dmg', who: 'neighbors', n: 5 }] },";
if (!s.includes(old)) throw new Error('не найдена плазменная турель');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('плазменная турель: 5 урона соседям');
