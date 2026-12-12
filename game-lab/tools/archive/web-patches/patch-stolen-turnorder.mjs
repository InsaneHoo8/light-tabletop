import fs from 'node:fs';

/* 1. Разметка: таблица ворованных способностей */
const ip = 'game-lab/web/index.html';
let h = fs.readFileSync(ip, 'utf8').replace(/\r\n/g, '\n');

if (!h.includes('stolen-body')) {
  const anchor = '<h3>Состояния</h3>';

  const block = `<h3 id="stolen-title" hidden>Ворованные способности</h3>
    <table id="stolen-table" hidden>
      <caption>Способности, украденные у других игроков</caption>
      <thead><tr><th scope="col">Боец</th><th scope="col">Украдено</th></tr></thead>
      <tbody id="stolen-body"></tbody>
    </table>

    ${anchor}`;

  if (!h.includes(anchor)) throw new Error('не найден блок состояний');
  h = h.replace(anchor, block);
  fs.writeFileSync(ip, h, 'utf8');
  console.log('страница: таблица ворованных способностей');
}

/* 2. Интерфейс */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* элементы */
rep("    buffs: document.getElementById('buffs-body'),",
  `    buffs: document.getElementById('buffs-body'),
    stolenBody: document.getElementById('stolen-body'),
    stolenTable: document.getElementById('stolen-table'),
    stolenTitle: document.getElementById('stolen-title'),`,
  'элементы ворованных');

/* порядок строк по очереди хода */
rep(`    el.table.innerHTML = '';
    state.players.forEach(function (q) {`,
  `    el.table.innerHTML = '';

    /* порядок строк повторяет очередь: сверху тот, чей ход сейчас */
    var order = [];
    var aliveOrder = state.players.map(function (q) { return q.idx; });
    for (var k = 0; k < aliveOrder.length; k++) order.push((state.turn + k) % aliveOrder.length);

    order.forEach(function (idx) {
      var q = state.players[idx];`,
  'порядок строк по очереди');

rep(`      if (q.idx === human) tr.className = 'you';
      el.table.appendChild(tr);
    });`,
  `      if (q.idx === human) tr.className = 'you';
      if (q.idx === state.turn) tr.classList.add('current');
      el.table.appendChild(tr);
    });`,
  'подсветка текущего');

/* способности: свои и ворованные отдельно */
rep(`          '<td>' + q.abilities.length + ' из ' + q.handLimit + '</td>' +`,
  `          '<td>' + q.abilities.filter(function (x) { return !x.stolen; }).length + ' из ' + q.handLimit +
            (q.abilities.some(function (x) { return x.stolen; }) ? ' + ' + q.abilities.filter(function (x) { return x.stolen; }).length + ' вор.' : '') + '</td>' +`,
  'свои и ворованные в таблице');

/* отрисовка ворованных */
rep(`  function statusSummary() {`,
  `  function renderStolen() {
    if (!el.stolenBody) return;

    var rows = [];
    state.players.forEach(function (q) {
      var stolenCards = q.abilities.filter(function (x) { return x.stolen; });
      if (!stolenCards.length) return;
      rows.push({ name: q.name + (q.idx === human ? ' (вы)' : ''), cards: stolenCards.map(function (x) { return x.name; }) });
    });

    el.stolenBody.innerHTML = '';
    if (!rows.length) {
      if (el.stolenTable) el.stolenTable.hidden = true;
      if (el.stolenTitle) el.stolenTitle.hidden = true;
      return;
    }

    if (el.stolenTable) el.stolenTable.hidden = false;
    if (el.stolenTitle) el.stolenTitle.hidden = false;

    rows.forEach(function (r) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + r.name + '</td><td>' + r.cards.join(', ') + '</td>';
      el.stolenBody.appendChild(tr);
    });
  }

  function statusSummary() {`,
  'функция ворованных');

rep(`    renderBuffs();`, `    renderBuffs();
    renderStolen();`, 'вызов отрисовки ворованных');

/* метка у ворованной карты в меню способностей */
rep(`        var cost = ab.modes ? Math.min.apply(null, ab.modes.map(function (m) { return m.cost; })) : ab.cost;
        return {
          label: ab.name + ', ' + cost + ' ' + energyWord(cost) + (ab.desc ? '. ' + digits(ab.desc) : ''),`,
  `        var cost = ab.modes ? Math.min.apply(null, ab.modes.map(function (m) { return m.cost; })) : ab.cost;
        var stolenMark = ab.stolen ? 'украденная, ' : '';
        return {
          label: stolenMark + ab.name + ', ' + cost + ' ' + energyWord(cost) + (ab.desc ? '. ' + digits(ab.desc) : ''),`,
  'метка у ворованной карты');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок: ' + n);

/* 3. Стиль подсветки текущего */
const cp = 'game-lab/web/style.css';
let c = fs.readFileSync(cp, 'utf8');
if (!c.includes('tr.current')) {
  c += `

/* строка того, чей ход сейчас */
tr.current td {
  background: rgba(143, 211, 255, 0.12);
}
`;
  fs.writeFileSync(cp, c, 'utf8');
  console.log('стили: подсветка текущего');
}
