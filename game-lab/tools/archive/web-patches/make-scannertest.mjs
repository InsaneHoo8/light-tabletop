/* Проверка выбора из верхних карт колоды в браузере. */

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

      me.hand = ['skaner'];
      me.mental = 10;
      st.turn = seat;
      window.__game.finish();

      var btn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('Применить артефакт') >= 0) btn = b;
      });
      if (!btn) { add('нет кнопки артефакта'); done(); return; }
      btn.click();

      var opts = document.querySelectorAll('#actions button');
      if (!opts.length) { add('нет вариантов артефакта'); done(); return; }
      opts[0].click();

      setTimeout(function () {
        var labels = [];
        document.querySelectorAll('#actions button').forEach(function (b) { labels.push(b.textContent); });

        add('вариантов из колоды: ' + labels.length);
        add('первый: ' + (labels[0] || '').slice(0, 70));
        add('последний: ' + (labels[labels.length - 1] || '').slice(0, 40));

        var after = window.__game.state();
        add('ход ' + after.turn + ' (мой ' + seat + '), в руке ' + after.players[seat].hand.length);
        done();
      }, 400);
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/scannertest.html', html, 'utf8');
console.log('проверка создана');
