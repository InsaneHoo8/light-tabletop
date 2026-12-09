import fs from 'node:fs';

/* 1. Порядок колонок: менталка и энергия рядом */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

const oldRow = `        '<td>' + q.mental + ' из ' + q.maxMental + '</td>' +
        '<td>' + (q.alive ? q.abilities.length + ' из ' + q.handLimit : '—') + '</td>' +
        '<td>' + q.mana + ' из ' + q.maxMana + '</td>' +`;
const newRow = `        '<td>' + q.mental + ' из ' + q.maxMental + '</td>' +
        '<td>' + q.mana + ' из ' + q.maxMana + '</td>' +
        '<td>' + (q.alive ? q.abilities.length + ' из ' + q.handLimit : '—') + '</td>' +`;

if (!a.includes(oldRow)) throw new Error('не найден порядок колонок');
a = a.replace(oldRow, newRow);
fs.writeFileSync(ap, a, 'utf8');
console.log('таблица: менталка и энергия рядом');

/* 2. Заголовки в том же порядке */
const ip = 'game-lab/web/index.html';
let h = fs.readFileSync(ip, 'utf8').replace(/\r\n/g, '\n');

const oldHead = `          <th scope="col">Менталка</th>
          <th scope="col">Способности в руке</th>
          <th scope="col">Энергия</th>`;
const newHead = `          <th scope="col">Менталка</th>
          <th scope="col">Энергия</th>
          <th scope="col">Способности в руке</th>`;

if (!h.includes(oldHead)) throw new Error('не найден порядок заголовков');
h = h.replace(oldHead, newHead);
fs.writeFileSync(ip, h, 'utf8');
console.log('таблица: заголовки переставлены');
