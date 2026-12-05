import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  var history = [];        /* все применённые действия по порядку */
  var seedUsed = null;`;
const neu = `  var history = [];        /* все применённые действия по порядку */
  var picks = [];          /* ваши выборы карт при сборе руки */
  var seedUsed = null;`;

if (!s.includes(old)) throw new Error('не найдено объявление history');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('picks объявлен рядом с history');
