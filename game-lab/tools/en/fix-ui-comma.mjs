import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "  'Энергия': 'Energy'\n";
const neu = "  'Энергия': 'Energy',\n";

if (!s.includes(old)) throw new Error('не найден последний элемент словаря');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('запятая восстановлена');
