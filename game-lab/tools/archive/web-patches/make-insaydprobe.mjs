/* Проверка интерфейса: выбор способностей Инсайдерской сделки. */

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
      if (tries > 150) { clearInterval(timer); add('не дождались'); done(); }
    }, 60);
  }

  setTimeout(function () {
    document.getElementById('start-button').click();

    waitMain(function () {
      try {
        var E = window.Engine;
        var st = window.__game.state();
        var seat = window.__game.seat();
        var me = st.players[seat];
        var card = window.GameData.CHARACTERS.find(function (c) { return c.id === 'mirai'; })
          .abilities.find(function (a) { return a.id === 'insayd'; });

        var autoBox = document.getElementById('auto-bots');
        if (autoBox) autoBox.checked = false;

        me.abilities.push(JSON.parse(JSON.stringify(card)));
        me.mana = 8;
        me.oldDiscard.push({ id: 'old1', name: 'Старая карта', cost: 1, ops: [] });
        me.newDiscard.push({ id: 'new1', name: 'Новая карта', cost: 1, ops: [] });
        st.turn = seat;
        st.phase = 'main';

        window.__game.finish();

        var btn = null;
        document.querySelectorAll('#actions button').forEach(function (b) {
          if (!btn && b.textContent.indexOf('Способность') >= 0) btn = b;
        });
        btn.click();

        var cardBtn = null;
        document.querySelectorAll('#actions button').forEach(function (b) {
          if (!cardBtn && b.textContent.indexOf('Инсайдерская сделка') >= 0) cardBtn = b;
        });
        cardBtn.click();

        var labels = [];
        document.querySelectorAll('#actions button').forEach(function (b) { labels.push(b.textContent.slice(0, 50)); });
        add('кнопки: ' + labels.join(' / '));

        var before = me.abilities.length;
        window.__game.step();
        var pickBtn = null;
        document.querySelectorAll('#actions button').forEach(function (b) {
          if (!pickBtn && b.textContent.indexOf('Назад') < 0) pickBtn = b;
        });
        if (pickBtn) pickBtn.click();

        var st2 = window.__game.state();
        add('после выбора: ожидание ' + !!st2.pendingAbility + ', способностей ' + me.abilities.length + ' (было ' + before + ')');
        done();
      } catch (err) {
        add('ошибка: ' + err.message);
        done();
      }
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/insaydprobe.html', html, 'utf8');
console.log('проверка создана');
