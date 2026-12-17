import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "{ id: 'hladagent', name: 'Выброс хладагента', cost: 1, desc: 'снимает пропуск хода, бьёт по два урона обоим соседям', ops: [{ t: 'purge' }, { t: 'dmg', who: 'neighbors', n: 1 }] },";
const neu = "{ id: 'hladagent', name: 'Выброс хладагента', cost: 1, desc: 'снимает пропуск хода, бьёт по 2 урона обоим соседям', ops: [{ t: 'purge' }, { t: 'dmg', who: 'neighbors', n: 2 }] },";

if (!s.includes(old)) throw new Error('не найден выброс хладагента');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('выброс хладагента: 2 урона');
