import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "onlyBtn.textContent = 'Ударить ' + owner.name + ' — '";
const neu = "onlyBtn.textContent = 'Ударить ' + owner.acc + ' — '";

if (!s.includes(old)) throw new Error('не найдена кнопка рёва');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('падеж в кнопке исправлен');
