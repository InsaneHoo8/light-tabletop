import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let lines = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n').split('\n');

/* Убираем хвосты старого блока шантажа после новой строки с modes */
const start = lines.findIndex(function (l) { return l.indexOf("id: 'shantazh'") >= 0; });
if (start < 0) throw new Error('не найден шантаж');

let end = start;
while (end < lines.length && lines[end].indexOf('] },        { label:') < 0) end++;
if (end >= lines.length) throw new Error('не найден хвост шантажа');

/* строки end..end+2 — мусор: {label...} без запятой, ] }, ] */
lines.splice(end, 3);

fs.writeFileSync(p, lines.join('\n'), 'utf8');
console.log('хвост шантажа убран');
