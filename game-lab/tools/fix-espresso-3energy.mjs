import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = "art('espresso', 'Двойной эспрессо', 'earth404', 1, 'две энергии и снимает пропуск, не тратит ход', [{ t: 'energy', who: 'self', n: 2 }, { t: 'purge' }], { freeAction: true }),";
const neu = "art('espresso', 'Двойной эспрессо', 'earth404', 1, 'три энергии и снимает пропуск, не тратит ход', [{ t: 'energy', who: 'self', n: 3 }, { t: 'purge' }], { freeAction: true }),";
if (!s.includes(old)) throw new Error('не найден двойной эспрессо');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('двойной эспрессо: 3 энергии');
