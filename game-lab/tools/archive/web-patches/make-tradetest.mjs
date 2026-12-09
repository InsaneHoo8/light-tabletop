/* Проверка выбора карт при обмене Мирай в браузере. */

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
    var chars = document.querySelectorAll('button.char');
    var mirai = -1;
    for (var i = 0; i < chars.length; i++) if (chars[i].textContent.indexOf('Мирай') >= 0) mirai = i;
    chars[mirai].click();
    document.getElementById('start-button').click();

    waitMain(function () {
      var st = window.__game.state();
      var seat = window.__game.seat();
      var me = st.players[seat];
      me.hand = ['klinok', 'foton'];
      for (var i = 0; i < st.players.length; i++) {
        if (i !== seat) st.players[i].hand = ['railgun', 'neyrostim'];
      }
      me.mental = 20;
      st.turn = seat;
      window.__game.finish();

      var tradeBtn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('Поменяться') >= 0) tradeBtn = b;
      });
      if (!tradeBtn) { add('нет кнопки'); done(); return; }
      tradeBtn.click();

      var targets = document.querySelectorAll('#actions button');
      add('шаг 1, целей: ' + (targets.length - 1));
      targets[0].click();

      var gives = [];
      document.querySelectorAll('#actions button').forEach(function (b) { gives.push(b.textContent); });
      add('шаг 2: ' + gives.filter(function (t) { return t.indexOf('Отдать') >= 0; }).join('; '));

      /* отдаём вторую карту — Фотонный барьер */
      var giveBtn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('Фотонный') >= 0) giveBtn = b;
      });
      giveBtn.click();

      var takes = [];
      document.querySelectorAll('#actions button').forEach(function (b) { takes.push(b.textContent); });
      add('шаг 3: ' + takes.filter(function (t) { return t.indexOf('Взять') >= 0; }).join('; '));

      /* берём нейростимулятор */
      var takeBtn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('Нейростимулятор') >= 0) takeBtn = b;
      });
      takeBtn.click();

      setTimeout(function () {
        var after = window.__game.state();
        var mine = after.players[seat].hand;
        add('после обмена у меня: ' + mine.join(', '));
        add('ход ' + after.turn + ' (мой ' + seat + ')');
        done();
      }, 400);
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/tradetest.html', html, 'utf8');
console.log('проверка обмена создана');
