/* Проверка распределения места игрока и его позиции в круге. */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var seats = [0, 0, 0, 0];
  var positions = [0, 0, 0, 0];
  var done = 0;
  var errors = 0;

  function finish() {
    document.getElementById('probe').textContent =
      'места: ' + seats.join('/') + ' | позиции в круге: ' + positions.join('/') + ' | игр: ' + done + ' | ошибок: ' + errors;
  }

  function oneGame(cb) {
    document.getElementById('start-button').click();
    var waited = 0;
    var timer = setInterval(function () {
      waited += 100;
      var st = window.__game && window.__game.state();
      if (!st) { clearInterval(timer); errors++; cb(); return; }

      if (st.phase === 'pick') {
        var b = document.querySelectorAll('#actions button');
        if (b.length) b[0].click();
        return;
      }

      if (st.phase === 'main') {
        clearInterval(timer);
        var seat = window.__game.seat();
        seats[seat]++;
        positions[st.turn]++;
        done++;
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', bubbles: true }));
        setTimeout(cb, 150);
        return;
      }

      if (waited > 8000) { clearInterval(timer); errors++; cb(); }
    }, 80);
  }

  setTimeout(function () {
    var left = 40;
    function next() {
      if (left-- <= 0) { finish(); return; }
      oneGame(next);
    }
    next();
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/seatprobe.html', html, 'utf8');
console.log('проверка распределения создана');
