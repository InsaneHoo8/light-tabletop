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

/* разбор клавиши по физическому расположению: работает на любой раскладке */
rep(`  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      var delta = e.key === 'ArrowDown' ? 1 : -1;`,
  `  /* Клавиши привязаны к физическим кнопкам, поэтому работают при любой раскладке:
     на русской те же кнопки дают другие буквы, но code остаётся тем же. */
  function logicalKey(e) {
    var code = e.code || '';

    if (/^Digit[0-9]$/.test(code)) return code.slice(5);
    if (/^Numpad[0-9]$/.test(code)) return code.slice(6);

    var letters = {
      KeyH: 'h', KeyS: 's', KeyR: 'r', KeyN: 'n', KeyC: 'c', KeyM: 'm', KeyP: 'p'
    };
    if (letters[code]) return letters[code];
    if (code === 'Space') return ' ';
    if (code === 'Escape') return 'escape';
    if (code === 'Enter' || code === 'NumpadEnter') return 'enter';
    if (code === 'ArrowUp') return 'arrowup';
    if (code === 'ArrowDown') return 'arrowdown';

    /* если code недоступен, берём как есть */
    var raw = e.key ? e.key.toLowerCase() : '';
    if (raw === 'arrowup' || raw === 'arrowdown') return raw;
    if (raw === 'spacebar') return ' ';
    return raw;
  }

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    var pressed = logicalKey(e);

    if (pressed === 'arrowup' || pressed === 'arrowdown') {
      var delta = pressed === 'arrowdown' ? 1 : -1;`,
  'разбор клавиши по code');

/* дальше по коду используем уже разобранную клавишу */
rep(`    var key = e.key.toLowerCase();`, `    var key = pressed;`, 'переменная клавиши');

/* цифры тоже по физическому расположению */
rep(`    var digit = '123456789'.indexOf(e.key);`, `    var digit = '123456789'.indexOf(pressed);`, 'цифры по code');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
