import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      tr.innerHTML =
        '<td>' + q.name + (q.idx === human ? ' (вы)' : '') + '</td>' +
        '<td>' + D.WORLDS[q.world] + '</td>' +
        '<td>' + q.dmg + '</td>' +
        '<td>' + (q.alive ? q.hp + ' из ' + q.maxHp : 'выбыл') + '</td>' +
        '<td>' + q.mental + ' из ' + q.maxMental + '</td>' +
        '<td>' + q.mana + ' из ' + q.maxMana + '</td>' +
        '<td>' + (q.alive ? q.abilities.length + ' из ' + q.handLimit : '—') + '</td>' +
        '<td>' + (q.shield > 0 ? q.shield : 0) + '</td>' +
        '<td>' + q.hand.length + '</td>';`;

const neu = `      if (!q.alive) {
        tr.innerHTML =
          '<td>' + q.name + (q.idx === human ? ' (вы)' : '') + '</td>' +
          '<td>' + D.WORLDS[q.world] + '</td>' +
          '<td>—</td><td>выбыл</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td>';
      } else {
        tr.innerHTML =
          '<td>' + q.name + (q.idx === human ? ' (вы)' : '') + '</td>' +
          '<td>' + D.WORLDS[q.world] + '</td>' +
          '<td>' + q.dmg + '</td>' +
          '<td>' + q.hp + ' из ' + q.maxHp + '</td>' +
          '<td>' + q.mental + ' из ' + q.maxMental + '</td>' +
          '<td>' + q.mana + ' из ' + q.maxMana + '</td>' +
          '<td>' + q.abilities.length + ' из ' + q.handLimit + '</td>' +
          '<td>' + (q.shield > 0 ? q.shield : 0) + '</td>' +
          '<td>' + q.hand.length + '</td>';
      }`;

if (!s.includes(old)) throw new Error('не найдена строка таблицы');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('таблица: у выбывших вместо чисел прочерки');
