import fs from 'node:fs';

/* 1. HTML: отдельная строка соседей сразу после порядка хода */
const hp = 'game-lab/web/index.html';
let h = fs.readFileSync(hp, 'utf8').replace(/\r\n/g, '\n');
if (!h.includes('<p id="neighbors-info"')) {
  h = h.replace('    <p id="order-info" tabindex="0"></p>\n', '    <p id="order-info" tabindex="0"></p>\n    <p id="neighbors-info" tabindex="0"></p>\n');
  fs.writeFileSync(hp, h, 'utf8');
  console.log('html: строка соседей добавлена');
}

/* 2. app.js */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`    orderInfo: document.getElementById('order-info'),`,
  `    orderInfo: document.getElementById('order-info'),
    neighborsInfo: document.getElementById('neighbors-info'),`,
  'ссылка на строку соседей');

rep(`  function orderInfoText() {
    var text = orderText();
    var nb = E.neighbors(state, human);
    if (nb.length === 2) {
      text += 'Соседи: слева ' + state.players[nb[0]].name + ', справа ' + state.players[nb[1]].name + '.';
    } else if (nb.length === 1) {
      text += 'Сосед: ' + state.players[nb[0]].name + '.';
    }
    return text;
  }`,
  `  function orderInfoText() {
    return orderText();
  }

  function neighborsInfoText() {
    var nb = E.neighbors(state, human);
    if (nb.length === 2) {
      return 'Соседи: слева ' + state.players[nb[0]].name + ', справа ' + state.players[nb[1]].name + '.';
    }
    if (nb.length === 1) {
      return 'Сосед: ' + state.players[nb[0]].name + '.';
    }
    return '';
  }`,
  'разделение порядка хода и соседей');

rep(`    if (el.orderInfo) {
      if (state.phase === 'main') {
        el.orderInfo.hidden = false;
        el.orderInfo.textContent = orderInfoText();
      } else {
        el.orderInfo.hidden = true;
        el.orderInfo.textContent = '';
      }
    }`,
  `    if (el.orderInfo) {
      if (state.phase === 'main') {
        el.orderInfo.hidden = false;
        el.orderInfo.textContent = orderInfoText();
      } else {
        el.orderInfo.hidden = true;
        el.orderInfo.textContent = '';
      }
    }

    if (el.neighborsInfo) {
      if (state.phase === 'main') {
        el.neighborsInfo.hidden = false;
        el.neighborsInfo.textContent = neighborsInfoText();
      } else {
        el.neighborsInfo.hidden = true;
        el.neighborsInfo.textContent = '';
      }
    }`,
  'отображение строки соседей');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок app: ' + n);
