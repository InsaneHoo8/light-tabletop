/* Проверка меню выбора артефакта у цели (Подмена трафика) */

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
        var st = window.__game.state();
        var seat = window.__game.seat();
        var me = st.players[seat];
        var autoBox = document.getElementById('auto-bots');
        if (autoBox) autoBox.checked = false;

        var card = window.GameData.CHARACTERS.find(function (c) { return c.id === 'glyuk'; })
          .abilities.find(function (a) { return a.id === 'podmena'; });

        me.abilities = [JSON.parse(JSON.stringify(card))];
        me.mana = 8;

        var other = st.players[seat === 0 ? 1 : 0];
        other.hand = ['klinok', 'berserk', 'skaner'];

        st.turn = seat;
        st.phase = 'main';
        window.__game.finish();

        var res = window.Engine.apply(st, 'ability', { ability: 0, target: other.idx });
        add('применение: ' + (res.ok ? res.text.slice(0, 50) : res.text));
        window.__game.step();

        var labels = [];
        document.querySelectorAll('#actions button').forEach(function (b) { labels.push(b.textContent.slice(0, 45)); });
        add('меню: ' + labels.join(' / '));
        add('подсказка: ' + document.getElementById('prompt').textContent);

        var pick = document.querySelectorAll('#actions button')[1];
        if (pick) pick.click();
        add('после выбора у цели артефактов: ' + other.hand.length);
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
fs.writeFileSync('game-lab/web/heroprobe.html', html, 'utf8');
console.log('проверка создана');
