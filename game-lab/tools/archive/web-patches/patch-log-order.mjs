import fs from 'node:fs';

const p = 'game-lab/web/index.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/* вырезаем блоки */
const logHeading = '    <h3>Журнал боя</h3>\n';
const logList = '    <ol id="log" class="log"></ol>\n';

const stolenStart = s.indexOf('    <h3 id="stolen-title"');
const statesStart = s.indexOf('    <h3>Состояния</h3>');
const logStart = s.indexOf(logHeading);
const listStart = s.indexOf(logList);

if ([stolenStart, statesStart, logStart, listStart].some(function (x) { return x < 0; })) {
  throw new Error('не найдены нужные блоки');
}

const stolenBlock = s.slice(stolenStart, statesStart);
const statesBlock = s.slice(statesStart, logStart);

/* новый порядок: таблица характеристик, состояния, ворованные, журнал с записью сразу под заголовком */
const beforeJournal = s.slice(0, stolenStart);
const afterList = s.slice(listStart + logList.length);

const newMiddle =
  statesBlock +
  stolenBlock +
  logHeading +
  logList;

s = beforeJournal + newMiddle + afterList;
fs.writeFileSync(p, s, 'utf8');
console.log('разметка: журнал идёт сразу под заголовком, таблицы выше');
