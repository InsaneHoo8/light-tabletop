import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "(abNames.length ? abNames.join(', ') : 'нет') + '.');";
const neu = "(abNames.length ? abNames.join(', ') : '—') + '.');";

if (!s.includes(old)) throw new Error('не найдено пустое перечисление способностей');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('просмотр: прочерк для способностей');
