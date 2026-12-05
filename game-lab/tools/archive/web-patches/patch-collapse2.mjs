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

/* стрелки в открытом списке двигают кандидата, а не закрепляют выбор */
rep(`          var chars = Array.prototype.slice.call(document.querySelectorAll('button.char'));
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
  `          if (listOpen) {
            var chars = Array.prototype.slice.call(document.querySelectorAll('button.char'));
            if (chars.length) {
              var cur = chars.indexOf(document.activeElement);
              var next = cur < 0 ? candidateIndex : (cur + delta + chars.length) % chars.length;
              chars[next].focus();
              setCandidate(next);
              e.preventDefault();
              return;
            }
          }`,
  'стрелки двигают кандидата');

/* Enter на персонаже закрепляет и сворачивает */
rep(`    /* Enter и пробел на кнопке персонажа: выбираем явно, чтобы работало и при включённом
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
    }`,
  `    /* Enter и пробел: на кнопке-переключателе открывают список, на персонаже закрепляют выбор */
    if ((key === 'enter' || key === ' ') && (!state || E.isOver(state))) {
      var focusedEl = document.activeElement;

      if (focusedEl === el.charToggle) {
        e.preventDefault();
        if (listOpen) closeList(false);
        else openList();
        return;
      }

      if (focusedEl && focusedEl.classList && focusedEl.classList.contains('char')) {
        e.preventDefault();
        setCandidate(Number(focusedEl.dataset.index), true);
        closeList(true);
        return;
      }
    }

    /* Escape в открытом списке отменяет выбор */
    if (key === 'escape' && (!state || E.isOver(state)) && listOpen) {
      e.preventDefault();
      closeList(false);
      return;
    }`,
  'Enter и Escape');

/* клавиша N возвращает фокус на переключатель, а не в скрытый список */
rep(`if (key === 'n') { el.start.hidden = false; el.game.hidden = true; say('Выбор персонажа.'); var firstChar = document.querySelector('button.char'); if (firstChar) firstChar.focus(); return; }`,
  `if (key === 'n') { el.start.hidden = false; el.game.hidden = true; if (listOpen) closeList(false); el.charToggle.focus(); say('Выбор персонажа. ' + el.charToggle.textContent); return; }`,
  'клавиша N');

/* переключатель списка: клик и Enter открывают и закрывают */
rep(`  el.charSelect.addEventListener('change', showCharacter);`, ``, 'старая подписка');

rep(`  say('Экран выбора персонажа.`,
  `  el.charToggle.addEventListener('click', function () {
    if (listOpen) closeList(false);
    else openList();
  });

  say('Экран выбора персонажа.`,
  'переключатель списка');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
