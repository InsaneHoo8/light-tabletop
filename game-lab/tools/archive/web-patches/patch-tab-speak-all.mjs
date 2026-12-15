import fs from 'node:fs';

const p = 'game-lab/web/pages-nav.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    if (!isNativeControl(el)) speak(el);`;
const neu = `    /* озвучиваем сами: так текст читается надёжнее, чем одним фокусом */
    if (el.tagName !== 'INPUT' && el.tagName !== 'SELECT' && el.tagName !== 'TEXTAREA') speak(el);`;

if (!s.includes(old)) throw new Error('не найдено условие озвучивания');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('озвучивание при каждом Tab');
