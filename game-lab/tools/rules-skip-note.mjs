import fs from 'node:fs';

const p = 'game-lab/tools/gen-rules-doc.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "add('- **Пропуск хода.** Цель теряет свой следующий ход.');";
const neu = "add('- **Пропуск хода.** Цель теряет свой следующий ход. Если у цели есть карта, снимающая пропуск — например, Свиток очищения или Превозмогание боли, — она решает в начале своего хода, сыграть её или пропустить ход.');";

if (!s.includes(old)) throw new Error('не найдена строка про пропуск');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('правила: добавлено решение при пропуске');
