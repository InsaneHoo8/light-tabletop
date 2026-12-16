import fs from 'node:fs';

/* 1. Разметка: раздел «Способности по пулам» */
const hp = 'game-lab/web/index.html';
let h = fs.readFileSync(hp, 'utf8').replace(/\r\n/g, '\n');

if (!h.includes('id="pools-body"')) {
  const anchor = `    <h3>Журнал боя</h3>`;
  if (!h.includes(anchor)) throw new Error('не найден журнал боя');
  const section = `    <h3>Способности по пулам</h3>
    <p id="pools-help" tabindex="0">Свежий пул — карты, которые ещё не брали в руку. Пока он не пуст, сыгранные карты уходят в старый сброс. Когда свежий пул пуст, сыгранные карты уходят в новый сброс. Обмен возвращает карту из свежего пула, а когда он пуст — из старого сброса. Из нового сброса обменом возвращать нельзя.</p>
    <table>
      <caption>Сколько способностей в руке и в пулах у каждого бойца</caption>
      <thead>
        <tr>
          <th scope="col">Боец</th>
          <th scope="col">В руке</th>
          <th scope="col">Свежий пул</th>
          <th scope="col">Старый сброс</th>
          <th scope="col">Новый сброс</th>
        </tr>
      </thead>
      <tbody id="pools-body"></tbody>
    </table>
    <p id="pools-mine" tabindex="0"></p>

`;
  h = h.replace(anchor, section + anchor);
  fs.writeFileSync(hp, h, 'utf8');
  console.log('html: раздел пулов');
} else {
  console.log('html: раздел пулов уже есть');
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

rep(`    buffs: document.getElementById('buffs-body'),`,
  `    buffs: document.getElementById('buffs-body'),
    poolsBody: document.getElementById('pools-body'),
    poolsMine: document.getElementById('pools-mine'),`,
  'ссылки на пулы');

/* Состояния: источник запретов, метки, аудита, ловушки */
rep(`    if (q.marked > 0) list.push('метка контракта: лечит бьющего на ' + q.marked);
    if (q.skipNext > 0) list.push('пропустит следующий ход');
    if (q.noAttack > 0) list.push('запрет обычной атаки');
    if (q.noAbilities > 0) list.push('запрет способностей');
    if (q.noArtifacts > 0) list.push('запрет артефактов');`,
  `    if (q.marked > 0) list.push('метка контракта: лечит бьющего на ' + q.marked +
      (q.markOwner !== null && q.markOwner !== undefined ? ' (наложил ' + state.players[q.markOwner].name + ')' : ''));
    if (q.auditBonus > 0) list.push('системный аудит: урон от ' +
      (q.auditOwner !== null && q.auditOwner !== undefined ? state.players[q.auditOwner].name : 'Мирай') + ' +' + q.auditBonus);
    if (q.skipNext > 0) list.push('пропустит следующий ход');
    if (q.noAttack > 0) list.push('запрет обычной атаки' + (q.noAttackBy ? ' (' + q.noAttackBy + ')' : ''));
    if (q.noAbilities > 0) list.push('запрет способностей' + (q.noAbilitiesBy ? ' (' + q.noAbilitiesBy + ')' : ''));
    if (q.noArtifacts > 0) list.push('запрет артефактов' + (q.noArtifactsBy ? ' (' + q.noArtifactsBy + ')' : ''));`,
  'состояния: источники и метки');

rep(`    if (q.restrictArmed && q.restrictTarget !== null) {
      list.push('не может бить ' + state.players[q.restrictTarget].name);
    }`,
  `    if (q.restrictArmed && q.restrictTarget !== null) {
      list.push('не может бить ' + state.players[q.restrictTarget].name);
    }

    if (q.noTargetIdx !== null && q.noTargetIdx !== undefined) {
      list.push('не может наносить урон ' + state.players[q.noTargetIdx].name + ' (гравитационная ловушка)');
    }`,
  'состояния: ловушка');

/* Рендер таблицы пулов */
rep(`    renderBuffs();`,
  `    renderBuffs();
    renderPools();`,
  'вызов таблицы пулов');

rep(`  function renderBuffs() {`,
  `  function renderPools() {
    if (!el.poolsBody) return;
    el.poolsBody.innerHTML = '';

    state.players.forEach(function (q) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + q.name + (q.idx === human ? ' (вы)' : '') + '</td>' +
        '<td>' + q.abilities.length + '</td>' +
        '<td>' + q.pool.length + '</td>' +
        '<td>' + q.oldDiscard.length + '</td>' +
        '<td>' + q.newDiscard.length + '</td>';
      makeRowReadable(tr);
      el.poolsBody.appendChild(tr);
    });

    if (!el.poolsMine) return;
    var me = state.players[human];
    var names = function (arr) {
      return arr.length ? arr.map(function (a) { return a.name; }).join(', ') : 'пусто';
    };
    var returnNow = 'ничего';
    if (me.pool.length) returnNow = me.pool[me.pool.length - 1].name + ' (свежий пул)';
    else if (me.oldDiscard.length) returnNow = me.oldDiscard[me.oldDiscard.length - 1].name + ' (старый сброс)';
    el.poolsMine.textContent = 'Ваши способности. В руке: ' + names(me.abilities) +
      '. Свежий пул: ' + names(me.pool) +
      '. Старый сброс: ' + names(me.oldDiscard) +
      '. Новый сброс: ' + names(me.newDiscard) +
      ' — обменом оттуда возвращать нельзя. Сейчас обмен вернёт: ' + returnNow + '.';
  }

  function renderBuffs() {`,
  'функция таблицы пулов');

/* Сводка по S */
rep(`    parts.push('В руке способности: ' + (p.abilities.length ? p.abilities.map(function (a) { return a.name; }).join(', ') : 'пусто'));`,
  `    parts.push('В руке способности: ' + (p.abilities.length ? p.abilities.map(function (a) { return a.name; }).join(', ') : 'пусто'));
    parts.push('Способности по пулам: свежий пул ' + p.pool.length + ', старый сброс ' + p.oldDiscard.length +
      ', новый сброс ' + p.newDiscard.length + '. Обмен возвращает из свежего пула, а когда он пуст — из старого сброса; из нового сброса нельзя');`,
  'сводка: пулы');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок интерфейса: ' + n);
