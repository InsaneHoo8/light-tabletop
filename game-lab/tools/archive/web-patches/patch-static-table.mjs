import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    el.table.innerHTML = '';

    /* порядок строк повторяет очередь: сверху тот, чей ход сейчас */
    var order = [];
    var aliveOrder = state.players.map(function (q) { return q.idx; });
    for (var k = 0; k < aliveOrder.length; k++) order.push((state.turn + k) % aliveOrder.length);

    order.forEach(function (idx) {
      var q = state.players[idx];`;

const neu = `    el.table.innerHTML = '';

    /* строки стоят на своих местах: порядок не меняется по ходу партии */
    state.players.forEach(function (q) {`;

if (!s.includes(old)) throw new Error('не найден поворот строк');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('таблица: строки больше не переставляются');
