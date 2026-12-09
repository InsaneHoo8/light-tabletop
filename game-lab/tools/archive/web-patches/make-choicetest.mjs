/* Проверка вопроса жертве шантажа в браузере. */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var out = [];
  function add(x) { out.push(x); }
  function done() { document.getElementById('probe').textContent = out.join(' | '); }

  function waitMain(cb) {
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var st = window.__game && window.__game.state();
      if (st && st.phase === 'pick') {
        var b = document.querySelectorAll('#actions button');
        if (b.length) b[0].click();
        return;
      }
      if (st && st.phase === 'main') { clearInterval(timer); cb(); return; }
      if (tries > 120) { clearInterval(timer); add('не дождались'); done(); }
    }, 100);
  }

  setTimeout(function () {
    document.getElementById('start-button').click();

    waitMain(function () {
      var st = window.__game.state();
      var seat = window.__game.seat();
      var me = st.players[seat];

      var autoBox = document.getElementById('auto-bots');
      if (autoBox) autoBox.checked = false;

      st.turn = seat;
      st.pendingChoice = {
        actor: (seat + 1) % 4,
        target: seat,
        name: 'Корпоративный шантаж',
        modes: [
          { label: 'цель отдаёт ресурсы', ops: [] },
          { label: 'цель получает шесть урона', ops: [] }
        ]
      };
      me.hp = 24;
      window.__game.step();

      var buttons = [];
      document.querySelectorAll('#actions button').forEach(function (b) { buttons.push(b.textContent); });
      add('варианты: ' + buttons.join(' / '));

      var dmg = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('шесть урона') >= 0) dmg = b;
      });
      if (!dmg) { add('нет кнопки урона'); done(); return; }
      dmg.click();

      setTimeout(function () {
        var after = window.__game.state();
        add('после выбора: хп ' + after.players[seat].hp + ', pendingChoice ' + JSON.stringify(after.pendingChoice) + ', ход ' + after.turn);
        done();
      }, 100);
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/choicetest.html', html, 'utf8');
console.log('проверка шантажа создана');
