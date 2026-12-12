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

/* метка выбывшего вынесена в отдельную строку, чтобы её можно было перевести */
rep(`  function render() {`,
  `  var DEAD_LABEL = 'выбыл';

  function render() {`,
  'переменная метки');

rep(`          '<td>—</td><td>выбыл</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td>';`,
  `          '<td>—</td><td>' + DEAD_LABEL + '</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td>';`,
  'строка выбывшего');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
