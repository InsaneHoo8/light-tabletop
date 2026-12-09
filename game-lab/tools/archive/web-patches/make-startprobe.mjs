/* Проверка распределения первого хода по 30 партиям. */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var first = [0, 0, 0, 0];
  var seat = [0, 0, 0, 0];
  var games = 0;

  function oneGame(cb) {
    document.getElementById('start-button').click();
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var st = window.__game && window.__game.state();
      if (st && st.phase === 'pick') {
        var b = document.querySelectorAll('#actions button');
        if (b.length) b[0].click();
        return;
      }
      if (st && st.phase === 'main') {
        clearInterval(timer);
        first[st.turn]++;
        seat[window.__game.seat()]++;
        games++;
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', bubbles: true }));
        setTimeout(cb, 120);
        return;
      }
      if (tries > 100) { clearInterval(timer); cb(); }
    }, 80);
  }

  setTimeout(function () {
    var left = 30;
    function next() {
      if (left-- <= 0) {
        document.getElementById('probe').textContent =
          'первый ход: ' + first.join('/') + ' | места: ' + seat.join('/') + ' | игр: ' + games;
        return;
      }
      oneGame(next);
    }
    next();
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/startprobe.html', html, 'utf8');
console.log('проверка первого хода создана');
