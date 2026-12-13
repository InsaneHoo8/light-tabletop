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

/* 1. Запоминаем, кто ходит первым */
rep(`  function applyStartSeat() {
    if (state && state.phase === 'main') state.turn = startSeat();
  }`,
  `  function applyStartSeat() {
    if (state && state.phase === 'main') {
      state.turn = startSeat();
      state.startSeat = startSeat();
    }
  }`,
  'стартовое место запоминается');

/* 2. Строки таблицы — в порядке хода, начиная с первого */
rep(`    /* строки стоят на своих местах: порядок не меняется по ходу партии */
    state.players.forEach(function (q) {`,
  `    /* строки идут в порядке хода: сверху первый, снизу последний */
    var startSeat = state.startSeat === undefined ? 0 : state.startSeat;
    var ordered = state.players.slice().sort(function (a, b) {
      var da = (a.idx - startSeat + state.players.length) % state.players.length;
      var db = (b.idx - startSeat + state.players.length) % state.players.length;
      return da - db;
    });

    ordered.forEach(function (q) {`,
  'порядок строк по очереди хода');

/* 3. Подсказка о порядке хода */
rep(`    el.turnInfo.textContent = nbText + 'Ваш ход. Обычная атака наносит '`,
  `    el.turnInfo.textContent = orderText() + nbText + 'Ваш ход. Обычная атака наносит '`,
  'порядок в строке хода');

rep(`  function render() {`,
  `  function orderText() {
    var startSeat = state.startSeat === undefined ? 0 : state.startSeat;
    var list = state.players.slice().sort(function (a, b) {
      var da = (a.idx - startSeat + state.players.length) % state.players.length;
      var db = (b.idx - startSeat + state.players.length) % state.players.length;
      return da - db;
    }).map(function (q) { return q.name; });
    return 'Порядок хода: ' + list.join(', ') + '. ';
  }

  function render() {`,
  'функция описания порядка');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
