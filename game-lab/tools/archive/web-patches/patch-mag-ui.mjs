import fs from 'node:fs';

/* 1. Интерфейс: у Мага нет вопроса о варианте обмена */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`  function pickExchangeMode(index) {
    var p = state.players[human];`,
  `  function pickExchangeMode(index) {
    var p = state.players[human];

    /* Маг при обмене получает и энергию, и способность — выбирать нечего */
    if (p.charId === 'mag') {
      doApply('exchange', { artifact: index });
      return;
    }`,
  'обмен Мага без вопроса');

/* 2. Таблица состояний */

rep(`    buffs: document.getElementById('buffs-body'),`, ``, 'проверка карты элементов');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок: ' + n);
