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

/* 1. карта элементов */
if (!s.includes("buffs: document.getElementById('buffs-body')")) {
  rep("    table: document.getElementById('table-body'),",
    "    table: document.getElementById('table-body'),\n    buffs: document.getElementById('buffs-body'),",
    'элемент таблицы состояний');
}

/* 2. функции состояний и вызов в конце render */
if (!s.includes('function renderBuffs(')) {
  rep(`  function statusSummary() {`,
    `  /* что сейчас действует на каждом бойце */
  function buffLines(q) {
    if (!q.alive) return ['выбыл'];

    var list = [];

    if (q.shield > 0) list.push('щит ' + q.shield + ' из ' + q.shieldCap);
    if (q.buff > 0) list.push('урон +' + q.buff);
    if (q.buffAll > 0) list.push('урон +' + q.buffAll + ' всем');
    if (q.reduce > 0) list.push('получаемый урон минус ' + q.reduce);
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
      var notPart = (q.forceNot !== null && q.forceNot !== undefined)
        ? ', но не ' + state.players[q.forceNot].name
        : '';
      list.push('обязан атаковать ' + forced + notPart);
    }

    if (q.restrictArmed && q.restrictTarget !== null) {
      list.push('не может бить ' + state.players[q.restrictTarget].name);
    }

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

  function statusSummary() {`,
    'функции состояний');
}

if (!s.includes('renderBuffs();')) {
  rep(`    el.turnInfo.textContent = 'Круг ' + state.round + '. Ходов в вашей руке: ' +`,
    `    renderBuffs();

    el.turnInfo.textContent = 'Круг ' + state.round + '. Ходов в вашей руке: ' +`,
    'вызов отрисовки состояний');
}

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
