import fs from 'node:fs';

const p = 'game-lab/web/actiontest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      var st = window.__game.state();
      add('фаза ' + st.phase + ', ход ' + st.turn + ', моё место ' + window.__game.seat());

      var me = st.players[window.__game.seat()];`;

const neu = `      var st = window.__game.state();
      var mySeat = window.__game.seat();
      add('фаза ' + st.phase + ', ход ' + st.turn + ', моё место ' + mySeat);

      /* ждём своего хода: боты могут ходить после драфта */
      if (st.turn !== mySeat) {
        document.getElementById('auto-bots').checked = false;
        var waitTurn = setInterval(function () {
          var cur = window.__game.state();
          if (cur.turn === mySeat) {
            clearInterval(waitTurn);
            actNow();
          }
        }, 150);
        setTimeout(function () { clearInterval(waitTurn); add('своего хода не дождались'); done(); }, 8000);
        return;
      }

      actNow();

      function actNow() {
      var st2 = window.__game.state();
      var me = st2.players[mySeat];`;

if (!s.includes(old)) throw new Error('не найдена точка вставки');
s = s.replace(old, neu);

const oldEnd = `      setTimeout(function () {
        var after = window.__game.state();
        var act = document.querySelectorAll('#actions button').length;
        add('после нейростимулятора: ход ' + after.turn + ', моё место ' + window.__game.seat() +
            ', кнопок действий ' + act + ', в запасе ' + after.players[window.__game.seat()].extraActions);
        done();
      }, 500);`;

const newEnd = `      setTimeout(function () {
        var after = window.__game.state();
        var act = document.querySelectorAll('#actions button').length;
        add('после нейростимулятора: ход ' + after.turn + ', моё место ' + mySeat +
            ', кнопок действий ' + act + ', в запасе ' + after.players[mySeat].extraActions);
        done();
      }, 500);
      }`;

if (!s.includes(oldEnd)) throw new Error('не найден конец сценария');
s = s.replace(oldEnd, newEnd);

fs.writeFileSync(p, s, 'utf8');
console.log('тест ждёт своего хода');
