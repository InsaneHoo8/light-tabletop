import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/* находим строку с определением и правим её */
const lineStart = s.indexOf("{ id: 'shantazh'");
if (lineStart < 0) throw new Error('не найдено определение шантажа');

const nextLine = s.indexOf('\n', lineStart);
let block = s.slice(lineStart, nextLine);

/* добавляем флаг byTarget в конец объекта способности */
if (block.includes('byTarget')) {
  console.log('флаг уже есть');
} else {
  block = block.replace(/\s*\},?\s*$/, "}, { id: 'shantazh', byTarget: true }".replace("{ id: 'shantazh', byTarget: true }", '').trim());
  console.log('после обработки: ' + block.slice(-120));
  fs.writeFileSync(p, s, 'utf8');
}
