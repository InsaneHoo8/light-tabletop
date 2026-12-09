/* Проверка вопроса о пропуске хода в браузере. */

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
      me.hand = ['svitok'];
      me.mental = 5;
      me.skipNext = 1;
      st.turn = seat;

      /* имитируем состояние «ход под пропуском» */
      st.pendingSkip = { idx: seat, choice: { kind: 'artifact', index: 0, name: 'Свиток очищения', mana: 0, mental: 0 } };
      window.__game.step();

      var buttons = [];
      document.querySelectorAll('#actions button').forEach(function (b) { buttons.push(b.textContent); });
      add('варианты: ' + buttons.join(' / '));

      var play = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('Сыграть') >= 0) play = b;
      });
      if (!play) { add('нет кнопки игры'); done(); return; }
      play.click();

      setTimeout(function () {
        var after = window.__game.state();
        var m = after.players[seat];
        add('после: ход ' + after.turn + ' (мой ' + seat + '), пропуск ' + m.skipNext + ', рука ' + m.hand.length + ', pendingSkip ' + JSON.stringify(after.pendingSkip));
        done();
      }, 400);
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/skiptest.html', html, 'utf8');
console.log('проверка пропуска создана');
