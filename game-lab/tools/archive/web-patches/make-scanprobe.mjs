/* Проверка сканера в браузере: после применения должен появиться выбор трёх карт. */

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
      if (tries > 120) { clearInterval(timer); add('не дождались боя'); done(); }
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
      st.phase = 'main';
      window.__game.finish();

      add('место ' + seat + ', ход ' + st.turn + ', humanIdx ' + st.humanIdx);

      var btn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('Применить артефакт') >= 0) btn = b;
      });
      if (!btn) { add('нет кнопки артефакта'); done(); return; }
      btn.click();

      var opts = document.querySelectorAll('#actions button');
      add('вариантов артефакта: ' + opts.length);
      if (!opts.length) { add('меню артефактов пусто'); done(); return; }
      opts[0].click();

      var step = document.querySelectorAll('#actions button');
      add('после применения кнопок: ' + step.length);
      add('первая: ' + (step[0] ? step[0].textContent.slice(0, 50) : 'нет'));
      add('pendingDeck: ' + JSON.stringify(window.__game.state().pendingDeck && window.__game.state().pendingDeck.cards.length));
      add('заголовок: ' + (document.getElementById('prompt') ? document.getElementById('prompt').textContent.slice(0, 40) : 'нет'));
      done();
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/scanprobe.html', html, 'utf8');
console.log('проверка создана');
