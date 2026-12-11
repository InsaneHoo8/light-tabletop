import fs from 'node:fs';

/* 1. Элемент таблицы состояний */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

if (!a.includes("buffs: document.getElementById('buffs-body')")) {
  const old = "    table: document.getElementById('table-body'),";
  const neu = "    table: document.getElementById('table-body'),\n    buffs: document.getElementById('buffs-body'),";

  if (!a.includes(old)) throw new Error('не найдена карта элементов');
  a = a.replace(old, neu);
  console.log('элемент таблицы состояний добавлен');
}

/* 2. Отрисовка состояний */
if (!a.includes('function renderBuffs(')) {
  const anchor = '  function render() {';

  const fn = `  /* строки для таблицы состояний: что сейчас действует на каждом бойце */
  function buffLines(q) {
    var list = [];

    if (!q.alive) return ['выбыл'];

    if (q.shield > 0) list.push('щит ' + q.shield + ' из ' + q.shieldCap);
    if (q.buff > 0) list.push('урон +' + q.buff);
    if (q.buffAll > 0) list.push('урон +' + q.buffAll + ' всем');
    if (q.reduce > 0) list.push('получаемый урон −' + q.reduce);
    if (q.weakened > 0) list.push('бьёт слабее на ' + q.weakened);
    if (q.dot > 0) list.push('отложенный урон ' + q.dot);
    if (q.marked > 0) list.push('метка контракта: лечит бьющего на ' + q.marked);
    if (q.skipNext > 0) list.push('пропустит следующий ход');
    if (q.noAttack > 0) list.push('запрет обычной атаки');
    if (q.noAbilities > 0) list.push('запрет способностей');
    if (q.noArtifacts > 0) list.push('запрет артефактов');
    if (q.tax > 0) list.push('карты дороже на ' + q.tax);
    if (q.blockNext > 0) list.push('следующий удар заблокирован');
    if (q.extraActions > 0) list.push('ещё действий: ' + q.extraActions);
    if (q.forceAttack !== null && q.forceAttack !== undefined) {
      var forced = q.forceAttack >= 0 ? state.players[q.forceAttack].name : 'соседа';
      list.push('обязан атаковать ' + forced + (q.forceNot !== null && q.forceNot !== undefined ? ', но не ' + state.players[q.forceNot].name : ''));
    }
    if (q.restrictArmed && q.restrictTarget !== null) list.push('не может бить ' + state.players[q.restrictTarget].name);

    return list.length ? list : ['нет эффектов'];
  }

  function renderBuffs() {
    if (!el.buffs) return;
    el.buffs.innerHTML = '';
    state.players.forEach(function (q) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + q.name + (q.idx === human ? ' (вы)' : '') + '</td>' +
        '<td>' + buffLines(q).join('; ') + '</td>';
      el.buffs.appendChild(tr);
    });
  }

  function render() {`;

  if (!a.includes(anchor)) throw new Error('не найдена функция render');
  a = a.replace(anchor, fn);
  console.log('функция состояний добавлена');
}

/* 3. Вызов в render */
if (!a.includes('renderBuffs();')) {
  const anchor = "    el.table.appendChild(tr);";
  if (!a.includes(anchor)) throw new Error('не найдено место вызова');
  a = a.replace(anchor, anchor + '\n    });\n\n    renderBuffs();\n  }\n\n  function __unusedRenderTail() {\n    state.players.forEach(function (q) {');
  console.log('вызов добавлен (временная заглушка)');
}

fs.writeFileSync(ap, a, 'utf8');
