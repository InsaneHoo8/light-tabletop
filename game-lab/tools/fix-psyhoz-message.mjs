import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/* Психоз у бота: сообщение без числа, приводим к общей форме */
const old = "events.push('Психоз: ' + botVictim.name + ' бьёт обычной атакой.');";
const neu = "events.push('Психоз: ' + botVictim.name + ' бьёт обычной атакой на ' + (botVictim.dmg + 1) + '.');";

if (!s.includes(old)) throw new Error('не найдено сообщение психоза');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('психоз: единая форма сообщения');
