import fs from 'node:fs';

/* 1. Убираем таблицу из разметки */
const ip = 'game-lab/web/index.html';
let h = fs.readFileSync(ip, 'utf8').replace(/\r\n/g, '\n');

const start = h.indexOf('    <h3 id="stolen-title"');
const end = h.indexOf('    <h3>Журнал боя</h3>');

if (start < 0 || end < 0) throw new Error('не найден блок ворованных');
h = h.slice(0, start) + h.slice(end);
fs.writeFileSync(ip, h, 'utf8');
console.log('страница: таблица ворованных убрана');

/* 2. Убираем отрисовку */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`    stolenBody: document.getElementById('stolen-body'),
    stolenTable: document.getElementById('stolen-table'),
    stolenTitle: document.getElementById('stolen-title'),
`, '', 'элементы убраны');

const funcStart = a.indexOf('  function renderStolen() {');
const funcEnd = a.indexOf('  function statusSummary() {');
if (funcStart < 0 || funcEnd < 0) throw new Error('не найдена функция ворованных');

a = a.slice(0, funcStart) + a.slice(funcEnd);
n++;
console.log('ok: функция убрана');

rep(`    renderBuffs();
    renderStolen();`, `    renderBuffs();`, 'вызов убран');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок: ' + n);
