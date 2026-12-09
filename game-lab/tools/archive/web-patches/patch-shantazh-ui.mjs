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

/* 1. способность, где вариант выбирает цель: не спрашивать вариант у применяющего */
rep(`    if (ab.modes) {
      var modes = ab.modes.map(function (m, mi) {`,
  `    if (ab.modes && !ab.byTarget) {
      var modes = ab.modes.map(function (m, mi) {`,
  'пропуск выбора варианта');

/* 2. вопрос цели */
rep(`    /* ход под пропуском: спрашиваем, играть ли карту против пропуска */`,
  `    /* вас шантажируют: выбор за вами */
    if (state.pendingChoice && !step && state.pendingChoice.target === human) {
      menu(state.pendingChoice.modes.map(function (m, i) {
        return { label: m.label, run: function () { doApply('targetChoice', { choice: i }); } };
      }), 'Вас шантажируют: отдать ресурсы или получить шесть урона?');
      return;
    }

    /* ход под пропуском: спрашиваем, играть ли карту против пропуска */`,
  'вопрос цели');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
