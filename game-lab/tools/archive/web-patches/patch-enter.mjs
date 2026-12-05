import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    if (key === 'm') {`;

const neu = `    /* Enter и пробел на кнопке персонажа: выбираем явно, чтобы работало и при включённом
       виртуальном курсоре экранного диктора */
    if ((key === 'enter' || key === ' ') && (!state || E.isOver(state))) {
      var focusedChar = document.activeElement;
      if (focusedChar && focusedChar.classList && focusedChar.classList.contains('char')) {
        e.preventDefault();
        var idxFocused = Number(focusedChar.dataset.index);
        choose(idxFocused);
        say(fullLine(D.CHARACTERS[idxFocused]));
        return;
      }
    }

    if (key === 'm') {`;

if (!s.includes(old)) throw new Error('не найдена клавиша m');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('Enter на персонаже обрабатывается явно');
