import fs from 'node:fs';

/* ================= HTML ================= */
const hp = 'game-lab/web/index.html';
let h = fs.readFileSync(hp, 'utf8').replace(/\r\n/g, '\n');

const oldBlock = `  <section id="game" hidden aria-labelledby="game-h">
    <h2 id="game-h">Бой</h2>

    <p>
      <button type="button" id="exit-button">В главное меню</button>
    </p>

    <p id="status-line" role="status" aria-live="polite" aria-atomic="true" class="status" tabindex="0"></p>

    <p id="my-character" class="info"></p>

    <h3 id="turn-h">Ваш ход</h3>
    <p id="turn-info" tabindex="0"></p>`;

const newBlock = `  <section id="game" hidden aria-labelledby="game-h">
    <button type="button" id="exit-button">В главное меню</button>

    <h2 id="game-h">Бой</h2>

    <p id="my-character" class="info" tabindex="0"></p>

    <p id="order-info" tabindex="0"></p>

    <h3 id="turn-h">Состояние хода</h3>
    <p id="turn-info" tabindex="0"></p>

    <p id="status-line" aria-live="polite" aria-atomic="true" class="status" tabindex="0"></p>`;

if (!h.includes(oldBlock)) throw new Error('не найден блок начала игры');
h = h.replace(oldBlock, newBlock);
fs.writeFileSync(hp, h, 'utf8');
console.log('html: новый порядок и статус без роли');

/* ================= app.js ================= */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`    turnInfo: document.getElementById('turn-info'),`,
  `    turnInfo: document.getElementById('turn-info'),
    orderInfo: document.getElementById('order-info'),`,
  'ссылка на порядок хода');

/* Порядок хода с номерами */
rep(`  function orderText() {
    var startSeat = state.startSeat === undefined ? 0 : state.startSeat;
    var list = state.players.slice().sort(function (a, b) {
      var da = (a.idx - startSeat + state.players.length) % state.players.length;
      var db = (b.idx - startSeat + state.players.length) % state.players.length;
      return da - db;
    }).map(function (q) { return q.name; });
    return 'Порядок хода: ' + list.join(', ') + '. ';
  }`,
  `  function orderText() {
    var startSeat = state.startSeat === undefined ? 0 : state.startSeat;
    var list = state.players.slice().sort(function (a, b) {
      var da = (a.idx - startSeat + state.players.length) % state.players.length;
      var db = (b.idx - startSeat + state.players.length) % state.players.length;
      return da - db;
    }).map(function (q) { return q.name; });
    return 'Порядок хода: ' + list.map(function (name, i) { return (i + 1) + ') ' + name; }).join(', ') + '. ';
  }

  function orderInfoText() {
    var text = orderText();
    var nb = E.neighbors(state, human);
    if (nb.length === 2) {
      text += 'Соседи: слева ' + state.players[nb[0]].name + ', справа ' + state.players[nb[1]].name + '.';
    } else if (nb.length === 1) {
      text += 'Сосед: ' + state.players[nb[0]].name + '.';
    }
    return text;
  }`,
  'порядок и соседи');

/* Заголовок состояния хода и отдельный блок порядка */
rep(`    if (el.turnHeading) el.turnHeading.textContent = state.phase === 'pick' ? 'Сбор руки' : 'Ваш ход';

    el.table.innerHTML = '';`,
  `    if (el.turnHeading) el.turnHeading.textContent = state.phase === 'pick' ? 'Сбор руки' : 'Состояние хода';

    if (el.orderInfo) {
      if (state.phase === 'main') {
        el.orderInfo.hidden = false;
        el.orderInfo.textContent = orderInfoText();
      } else {
        el.orderInfo.hidden = true;
        el.orderInfo.textContent = '';
      }
    }

    el.table.innerHTML = '';`,
  'заголовок и блок порядка');

/* Ход другого игрока */
rep(`      el.turnInfo.textContent = 'Сейчас ходит ' + who + '.';`,
  `      el.turnInfo.textContent = 'Сейчас ходит ' + who + '. Ваш ход будет после него.';`,
  'ход другого игрока');

/* Свой ход: без порядка и без повтора «Ваш ход» в заголовке */
rep(`    var nbNow = E.neighbors(state, human);
    var nbText = nbNow.length === 2
      ? 'Слева ' + state.players[nbNow[0]].name + ', справа ' + state.players[nbNow[1]].name + '. '
      : '';
    el.turnInfo.textContent = orderText() + nbText + 'Ваш ход. Обычная атака наносит ' + p.dmg + ' ' + damageWord(p.dmg) +
      '. Цифра выбирает действие, стрелки листают, Enter подтверждает.';`,
  `    el.turnInfo.textContent = 'Ваш ход. Обычная атака наносит ' + p.dmg + ' ' + damageWord(p.dmg) +
      '. Цифра выбирает действие, стрелки листают, Enter подтверждает.';`,
  'свой ход без порядка');

/* Начало своего хода: жёлтая строка без повтора «Ваш ход» */
rep(`      say('Ваш ход. Здоровье ' + me.hp + ' из ' + me.maxHp + ', энергия ' + me.mana + ' из ' + me.maxMana +
        ', щит ' + (me.shield || 0) + '. Действий в руке: способностей ' + me.abilities.length +
        ', артефактов ' + me.hand.length + '.');`,
  `      say('Здоровье ' + me.hp + ' из ' + me.maxHp + ', энергия ' + me.mana + ' из ' + me.maxMana +
        ', щит ' + (me.shield || 0) + '. В руке способностей ' + me.abilities.length +
        ', артефактов ' + me.hand.length + '.');`,
  'статистика без «Ваш ход»');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок app: ' + n);

/* ================= en-ui.js ================= */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const additions = {
  'Состояние хода': 'Turn state',
  'Сосед: ': 'Neighbour: ',
  'Здоровье ': 'Health ',
  '. В руке способностей ': '. Abilities in hand: '
};
const lastBrace = u.lastIndexOf('};');
let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (u.includes("'" + ru + "'")) { console.log('уже есть: ' + ru); continue; }
  extra += "  '" + ru + "': '" + en + "',\n";
}
if (extra) {
  let head = u.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lastBrace);
  fs.writeFileSync(up, u, 'utf8');
  console.log('переводы добавлены');
}
