/* Проверка пассивки Мирай в браузере: кнопка есть, обмен работает, ход не тратится. */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var out = [];
  function add(x) { out.push(x); }
  function done() { document.getElementById('probe').textContent = out.join(' | '); }

  function wait(pred, cb) {
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (pred()) { clearInterval(timer); cb(); return; }
      if (tries > 80) { clearInterval(timer); add('не дождались'); done(); }
    }, 100);
  }

  setTimeout(function () {
    var chars = document.querySelectorAll('button.char');
    var mirai = -1;
    for (var i = 0; i < chars.length; i++) if (chars[i].textContent.indexOf('Мирай') >= 0) mirai = i;
    chars[mirai].click();
    document.getElementById('start-button').click();

    wait(function () { return window.__game && window.__game.state().phase === 'main'; }, function () {
      var st = window.__game.state();
      var seat = window.__game.seat();
      var me = st.players[seat];
      add('играю за: ' + me.charId);

      /* подкладываем артефакты себе и соседу */
      me.hand = ['klinok'];
      for (var i = 0; i < st.players.length; i++) {
        if (i !== seat) st.players[i].hand = ['railgun'];
      }
      st.turn = seat;
      window.__game.finish();

      var labels = [];
      document.querySelectorAll('#actions button').forEach(function (b) { labels.push(b.textContent); });
      var trade = labels.filter(function (t) { return t.indexOf('Поменяться') >= 0; });
      add('кнопка пассивки: ' + (trade.length ? trade[0].slice(0, 60) : 'нет'));

      if (!trade.length) { done(); return; }

      /* нажимаем кнопку пассивки */
      var btn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('Поменяться') >= 0) btn = b;
      });
      btn.click();

      var opts = document.querySelectorAll('#options button');
      add('кандидатов: ' + opts.length);
      if (opts.length) opts[0].click();

      setTimeout(function () {
        var after = window.__game.state();
        add('после обмена: ход ' + after.turn + ' (был ' + seat + '), артефактов у меня ' + after.players[seat].hand.length + ', пассивка использована: ' + after.players[seat].passiveUsed.trade);
        add('кнопка пассивки после: ' + (document.querySelectorAll('#actions button').length ? 'меню перерисовано' : 'меню пустое'));
        done();
      }, 500);
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/mirai-test.html', html, 'utf8');
console.log('проверочная страница создана');
