import fs from 'node:fs';

const p = 'game-lab/web/skiptest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      me.skipNext = 1;
      st.turn = seat;`;

const neu = `      me.skipNext = 1;
      st.turn = seat;

      /* выключаем автоботов, чтобы таймеры не мешали проверке */
      var autoBox = document.getElementById('auto-bots');
      if (autoBox) autoBox.checked = false;`;

if (!s.includes(old)) throw new Error('не найдено место в тесте');
s = s.replace(old, neu);

const oldCheck = `        add('после: ход ' + after.turn + ' (мой ' + seat + '), пропуск ' + m.skipNext + ', рука ' + m.hand.length + ', pendingSkip ' + JSON.stringify(after.pendingSkip));`;

const newCheck = `        var actionButtons = document.querySelectorAll('#actions button').length;
        add('после: ход ' + after.turn + ' (мой ' + seat + '), пропуск ' + m.skipNext + ', рука ' + m.hand.length + ', кнопок действий ' + actionButtons + ', pendingSkip ' + JSON.stringify(after.pendingSkip));`;

if (!s.includes(oldCheck)) throw new Error('не найдена проверка');
s = s.replace(oldCheck, newCheck);

fs.writeFileSync(p, s, 'utf8');
console.log('тест уточнён');
