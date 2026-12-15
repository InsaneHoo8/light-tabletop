import fs from 'node:fs';

const p = 'game-lab/web/pages-nav.js';
let s = fs.readFileSync(p, 'utf8');

const old = "document.querySelectorAll('.pages, #start, #help')";
const neu = "document.querySelectorAll('.pages, #start, #help, .pages-links')";

if (!s.includes(old)) throw new Error('не найден список областей');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('меню ссылок тоже обрабатывается');
