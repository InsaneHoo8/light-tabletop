/* Проверка массового психоза в интерфейсе: очередь подчинённых и выбор действия. */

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

  function labels() {
    var arr = [];
    document.querySelectorAll('#actions button').forEach(function (b) { arr.push(b.textContent.slice(0, 40)); });
    return arr;
  }

  setTimeout(function () {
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
        .abilities.find(function (a) { return a.id === 'psihkoz'; });
      me.abilities = [JSON.parse(JSON.stringify(card))];
      me.mana = 10;
      st.turn = seat;
      window.__game.finish();

      var btn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (!btn && b.textContent.indexOf('Способность') >= 0) btn = b;
      });
      btn.click();

      var cardBtn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (!cardBtn && b.textContent.indexOf('Массовый психоз') >= 0) cardBtn = b;
      });
      cardBtn.click();

      setTimeout(function () {
        add('подчинённые: ' + labels().filter(function (t) { return t.indexOf('Назад') < 0; }).join(' / '));

        /* выбираем первого подчинённого */
        var first = null;
        document.querySelectorAll('#actions button').forEach(function (b) {
          if (!first && b.textContent.indexOf('Назад') < 0) first = b;
        });
        first.click();

        setTimeout(function () {
          add('действия: ' + labels().filter(function (t) { return t.indexOf('Назад') < 0; }).join(' / '));

          var attack = null;
          document.querySelectorAll('#actions button').forEach(function (b) {
            if (!attack && b.textContent.indexOf('Обычная атака') >= 0) attack = b;
          });
          attack.click();

          setTimeout(function () {
            var after = window.__game.state();
            add('осталось подчинённых: ' + (after.pendingPsyhoz ? after.pendingPsyhoz.remaining.length : 'нет'));
            add('ход ' + after.turn + ' (мой ' + seat + ')');
            var next = labels().filter(function (t) { return t.indexOf('Назад') < 0; });
            add('следующие варианты: ' + next.slice(0, 2).join(' / '));
            done();
          }, 300);
        }, 300);
      }, 300);
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/psyhozprobe.html', html, 'utf8');
console.log('проверка создана');
