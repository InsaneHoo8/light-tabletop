import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `
    if (p.newDiscard.length) {
      var newCount = p.newDiscard.length;
      options.push({
        label: 'В новом сбросе ' + newCount + ' — обменом вернуть нельзя',
        run: function () { say('В новом сбросе ' + newCount + ' карт: обменом их вернуть нельзя.'); renderActions(); }
      });
    }`;

if (!s.includes(old)) throw new Error('не найдена кнопка про новый сброс');
s = s.replace(old, '');
fs.writeFileSync(p, s, 'utf8');
console.log('лишняя кнопка про новый сброс убрана');
