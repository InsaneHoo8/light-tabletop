import fs from 'node:fs';

/* 1. таблица: колонка со способностями в руке */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

const oldRow = `        '<td>' + q.mental + ' из ' + q.maxMental + '</td>' +`;
const newRow = `        '<td>' + q.mental + ' из ' + q.maxMental + '</td>' +
        '<td>' + (q.alive ? q.abilities.length + ' из ' + q.handLimit : '—') + '</td>' +`;

if (!a.includes(oldRow)) throw new Error('не найдена строка таблицы с менталкой');
a = a.replace(oldRow, newRow);
fs.writeFileSync(ap, a, 'utf8');
console.log('таблица: колонка способностей в руке');

/* 2. заголовок таблицы */
const ip = 'game-lab/web/index.html';
let h = fs.readFileSync(ip, 'utf8').replace(/\r\n/g, '\n');

if (!h.includes('<th scope="col">Способности</th>')) {
  const anchor = '          <th scope="col">Менталка</th>';
  if (!h.includes(anchor)) throw new Error('не найден заголовок менталки');
  h = h.replace(anchor, anchor + '\n          <th scope="col">Способности в руке</th>');
  fs.writeFileSync(ip, h, 'utf8');
  console.log('таблица: заголовок добавлен');
}

const capOld = '<caption>Урон обычной атаки, здоровье, щит, менталка и энергия всех участников</caption>';
const capNew = '<caption>Урон обычной атаки, здоровье, щит, менталка, энергия и способности в руке всех участников</caption>';
if (h.includes(capOld)) {
  h = h.replace(capOld, capNew);
  fs.writeFileSync(ip, h, 'utf8');
  console.log('таблица: подпись обновлена');
}
