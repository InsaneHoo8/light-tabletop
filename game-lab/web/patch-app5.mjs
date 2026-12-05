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

/* стрелки ходят по кнопкам текущего списка */
rep(`  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;`,
  `  /* стрелки переставляют фокус по кнопкам списка: работает и когда карт больше девяти */
  function moveFocus(delta) {
    var container = step ? el.options : el.actions;
    var buttons = Array.prototype.slice.call(container.querySelectorAll('button:not([disabled])'));
    if (!buttons.length) return false;
    var current = buttons.indexOf(document.activeElement);
    var next = current < 0 ? (delta > 0 ? 0 : buttons.length - 1) : (current + delta + buttons.length) % buttons.length;
    buttons[next].focus();
    return true;
  }

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (state && !E.isOver(state) && state.turn === human) {
        if (moveFocus(e.key === 'ArrowDown' ? 1 : -1)) { e.preventDefault(); return; }
      }
    }`,
  'стрелки по кнопкам');

/* подсказка в тексте действий */
rep(`    el.turnInfo.textContent = 'Ваш ход. Действий: ' + list.filter(function (a) { return !a.disabled; }).length +
      '. Выберите цифрой от 1 до ' + list.length + '.';`,
  `    el.turnInfo.textContent = 'Ваш ход. Действий: ' + list.filter(function (a) { return !a.disabled; }).length +
      '. Цифра выбирает, стрелки листают, Enter подтверждает.';`,
  'подсказка про стрелки');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
