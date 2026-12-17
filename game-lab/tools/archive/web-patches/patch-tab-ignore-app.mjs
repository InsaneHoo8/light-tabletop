import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    var pressed = logicalKey(e);

    if (pressed === 'arrowup' || pressed === 'arrowdown') {`;
const neu = `    var pressed = logicalKey(e);

    /* Tab обслуживает pages-nav: не считаем его игровой клавишей */
    if (pressed === 'tab') return;

    if (pressed === 'arrowup' || pressed === 'arrowdown') {`;

if (!s.includes(old)) throw new Error('не найден обработчик клавиш');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('Tab не трогает строку состояния');
