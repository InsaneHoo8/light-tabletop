import fs from 'node:fs';

const p = 'game-lab/web/index.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    <a href="rules.html">Правила игры</a>
    <a href="lore.html">История миров</a>`;

const neu = `    <a href="rules.html">Правила игры</a>
    <a href="lore.html">История миров</a>
    <a href="characters.html">Персонажи</a>
    <a href="artifacts.html">Артефакты</a>`;

if (!s.includes(old)) throw new Error('не найдено меню разделов');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('меню: добавлены «Персонажи» и «Артефакты»');
