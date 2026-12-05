import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "    if (key === 'n') { el.start.hidden = false; el.game.hidden = true; say('Выбор персонажа.'); el.charSelect.focus(); return; }";
const neu = "    if (key === 'n') { el.start.hidden = false; el.game.hidden = true; say('Выбор персонажа.'); var firstChar = document.querySelector('input[name=\"character\"]'); if (firstChar) firstChar.focus(); return; }";

if (!s.includes(old)) throw new Error('не найдена строка с N');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('клавиша N возвращает фокус на список');
