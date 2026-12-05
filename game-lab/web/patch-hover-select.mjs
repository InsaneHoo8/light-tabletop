import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      btn.addEventListener('mouseover', function () {
        if (document.activeElement !== btn) btn.focus();
        say(fullLine(c));
      });`;

const neu = `      btn.addEventListener('mouseover', function () {
        if (document.activeElement !== btn) btn.focus();
        /* наведение мышью ещё и выбирает персонажа: иначе кнопка «Начать бой» возьмёт прежнего */
        if (chosenIndex !== i) choose(i, true);
        say(fullLine(c));
      });`;

if (!s.includes(old)) throw new Error('не найден обработчик наведения у персонажа');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('наведение мышью выбирает персонажа');
