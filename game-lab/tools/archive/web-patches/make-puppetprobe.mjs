/* Проверка контроля разума в интерфейсе: выбор цели, затем выбор жертвы. */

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
    /* выбираем ЭтКору */
    var chars = document.querySelectorAll('button.char');
    for (var i = 0; i < chars.length; i++) {
      if (chars[i].textContent.indexOf('Эт') >= 0) { chars[i].click(); break; }
    }
    document.getElementById('start-button').click();

    waitMain(function () {
      var st = window.__game.state();
      var seat = window.__game.seat();
      var me = st.players[seat];
      var card = window.GameData.CHARACTERS.find(function (c) { return c.id === 'etkora'; })
        .abilities.find(function (a) { return a.id === 'kontrol'; });
      me.abilities = [JSON.parse(JSON.stringify(card))];
      me.mana = 10;
      st.turn = seat;
      window.__game.finish();

      var abilityBtn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (!abilityBtn && b.textContent.indexOf('Способность') >= 0) abilityBtn = b;
      });
      abilityBtn.click();

      var modeBtn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (!modeBtn && b.textContent.indexOf('цель бьёт') >= 0) modeBtn = b;
      });
      if (!modeBtn) { add('нет режима'); done(); return; }
      modeBtn.click();

      var targets = [];
      document.querySelectorAll('#actions button').forEach(function (b) { targets.push(b.textContent); });
      add('цели: ' + targets.filter(function (t) { return t.indexOf('Назад') < 0; }).length);

      var firstTarget = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (!firstTarget && b.textContent.indexOf('Назад') < 0) firstTarget = b;
      });
      firstTarget.click();

      var victims = [];
      document.querySelectorAll('#actions button').forEach(function (b) { victims.push(b.textContent); });
      add('жертвы: ' + victims.filter(function (t) { return t.indexOf('Назад') < 0; }).join(' / '));

      done();
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/puppetprobe.html', html, 'utf8');
console.log('проверка создана');
