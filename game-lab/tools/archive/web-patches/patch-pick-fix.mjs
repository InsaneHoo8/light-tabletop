import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. озвучка не повторяет один и тот же текст подряд */
rep(`  function say(text) {
    lastMessage = text;`,
  `  var lastSaidAt = 0;

  function say(text) {
    var now = Date.now();
    if (text === lastMessage && now - lastSaidAt < 400) return;
    lastSaidAt = now;
    lastMessage = text;`,
  'защита от повторов');

/* 2. один обработчик выбора: клик, наведение и стрелки говорят один раз */
rep(`      btn.addEventListener('click', function () { choose(i); });
      btn.addEventListener('mouseover', function () {
        if (document.activeElement !== btn) btn.focus();
        /* наведение мышью ещё и выбирает персонажа: иначе кнопка «Начать бой» возьмёт прежнего */
        if (chosenIndex !== i) choose(i, true);
        say(fullLine(c));
      });
      btn.addEventListener('focus', function () { say(fullLine(c)); });`,
  `      btn.addEventListener('click', function () {
        choose(i);
        say(fullLine(c));
      });
      btn.addEventListener('mouseover', function () {
        if (chosenIndex === i) return;
        if (document.activeElement !== btn) btn.focus();
        choose(i, true);
        say(fullLine(c));
      });`,
  'единый выбор и озвучка');

/* 3. Enter и пробел на кнопке персонажа обрабатывает сама кнопка */
rep(`    if ((key === 'enter' || key === ' ') && (!state || E.isOver(state))) {
      var focusedChar = document.activeElement;
      if (focusedChar && focusedChar.classList && focusedChar.classList.contains('char')) {
        e.preventDefault();
        choose(Number(focusedChar.dataset.index));
        return;
      }
    }

`, '', 'лишний перехват Enter убран');

/* 4. стрелки в меню выбирают и говорят один раз */
rep(`          var chars = Array.prototype.slice.call(document.querySelectorAll('button.char'));
          if (chars.length) {
            var cur = chars.indexOf(document.activeElement);
            var next = cur < 0 ? 0 : (cur + delta + chars.length) % chars.length;
            chars[next].focus();
            choose(next, true);
            e.preventDefault();
            return;
          }`,
  `          var chars = Array.prototype.slice.call(document.querySelectorAll('button.char'));
          if (chars.length) {
            var cur = chars.indexOf(document.activeElement);
            var next = cur < 0 ? 0 : (cur + delta + chars.length) % chars.length;
            chars[next].focus();
            if (chosenIndex !== next) {
              choose(next, true);
              say(fullLine(D.CHARACTERS[next]));
            }
            e.preventDefault();
            return;
          }`,
  'стрелки в меню');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
