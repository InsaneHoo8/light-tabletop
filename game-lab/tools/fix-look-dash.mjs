import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      (artNames.length ? artNames.join(', ') : 'нет') + '. Способности: ' +`;
const neu = `      (artNames.length ? artNames.join(', ') : '—') + '. Способности: ' +`;

if (!s.includes(old)) throw new Error('не найдено сообщение просмотра');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('просмотр: прочерк вместо «нет»');
