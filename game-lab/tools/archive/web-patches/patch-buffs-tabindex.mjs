import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      tr.innerHTML = '<td>' + q.name + (q.idx === human ? ' (вы)' : '') + '</td>' +
        '<td>' + buffLines(q).join('; ') + '</td>';
      el.buffs.appendChild(tr);`;

const neu = `      tr.innerHTML = '<td>' + q.name + (q.idx === human ? ' (вы)' : '') + '</td>' +
        '<td>' + buffLines(q).join('; ') + '</td>';
      tr.setAttribute('tabindex', '0');
      el.buffs.appendChild(tr);`;

if (!s.includes(old)) throw new Error('не найдено создание строк состояний');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('строки состояний доступны с клавиатуры');
