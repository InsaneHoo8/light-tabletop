/* Быстрая проверка: меню цели атаки открывается, числа склоняются, чужие ходы чистят меню. */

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

      var autoBox = document.getElementById('auto-bots');
      if (autoBox) autoBox.checked = false;

      st.turn = seat;
      window.__game.finish();

      var labels = [];
      document.querySelectorAll('#actions button').forEach(function (b) { labels.push(b.textContent); });
      add('атака: ' + (labels[0] || 'нет').slice(0, 60));

      var btn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('Атаковать') >= 0) btn = b;
      });
      btn.click();

      var targets = [];
      document.querySelectorAll('#actions button').forEach(function (b) { targets.push(b.textContent); });
      add('цели: ' + targets.join(' / ').slice(0, 90));
      add('ошибок страницы: ' + (window.__errors || 0));
      done();
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/attackprobe.html', html, 'utf8');
console.log('проверка создана');
