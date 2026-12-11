/* Проверка: обмен Мага без вопроса, таблица состояний, сканер. */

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
    /* выбираем Мага */
    var chars = document.querySelectorAll('button.char');
    for (var i = 0; i < chars.length; i++) {
      if (chars[i].textContent.indexOf('Маг') >= 0) { chars[i].click(); break; }
    }
    document.getElementById('start-button').click();

    waitMain(function () {
      var st = window.__game.state();
      var seat = window.__game.seat();
      var me = st.players[seat];
      add('играю за: ' + me.charId);

      var autoBox = document.getElementById('auto-bots');
      if (autoBox) autoBox.checked = false;

      me.hand = ['klinok'];
      me.mana = 1;
      st.turn = seat;
      window.__game.finish();

      var exBtn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('Обменять артефакт') >= 0) exBtn = b;
      });
      if (!exBtn) { add('нет кнопки обмена'); done(); return; }
      exBtn.click();

      var opts = document.querySelectorAll('#actions button');
      add('после выбора карты кнопок: ' + opts.length + ', первая: ' + (opts[0] ? opts[0].textContent.slice(0, 40) : 'нет'));

      /* если это карта обмена — жмём её */
      if (opts.length && opts[0].textContent.indexOf('Клинок') >= 0) opts[0].click();

      setTimeout(function () {
        var after = window.__game.state();
        var m = after.players[seat];
        add('после обмена: энергия ' + m.mana + ', способностей ' + m.abilities.length + ', карт ' + m.hand.length);

        var rows = document.querySelectorAll('#buffs-body tr');
        add('строк состояний: ' + rows.length);
        add('первая строка: ' + (rows[0] ? rows[0].textContent.slice(0, 50) : 'нет'));
        done();
      }, 400);
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/magprobe.html', html, 'utf8');
console.log('проверка создана');
