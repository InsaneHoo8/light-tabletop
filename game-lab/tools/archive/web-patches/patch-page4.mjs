import fs from 'node:fs';

const p = 'game-lab/web/index.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = '      <button type="button" id="start-button">Начать бой</button>';
const neu = '      <button type="button" id="start-button">Начать бой</button>\n      <button type="button" id="resume-button" hidden>Продолжить бой</button>';

if (!s.includes(old)) throw new Error('не найдена кнопка старта');
s = s.replace(old, neu);

const oldHelp = '<li>N — вернуться к выбору персонажа.</li>';
const newHelp = '<li>N — вернуться к выбору персонажа.</li>\n      <li>C — продолжить сохранённую партию. Партия сохраняется сама после каждого хода.</li>';

if (!s.includes(oldHelp)) throw new Error('не найдена справка');
s = s.replace(oldHelp, newHelp);

fs.writeFileSync(p, s, 'utf8');
console.log('страница обновлена');
