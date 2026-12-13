/* Проверка: под рёвом в интерфейсе только кнопка удара по обидчику. */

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

      /* сосед-обидчик */
      var neighbors = window.GameEngine.neighbors(st, seat);
      var owner = neighbors[0];

      me.tauntDamage = 4;
      me.tauntFrom = owner;
      me.forceAttack = owner;
      st.turn = seat;
      window.__game.finish();

      var labels = [];
      document.querySelectorAll('#actions button').forEach(function (b) {
        labels.push(b.textContent.slice(0, 70) + (b.disabled ? ' [неактивна]' : ''));
      });
      add('кнопки: ' + labels.join(' / '));
      add('подсказка: ' + document.getElementById('prompt').textContent);
      done();
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/tauntprobe.html', html, 'utf8');
console.log('проверка создана');
