/* Проверка: строки таблицы идут в порядке хода, первым сверху. */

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
    }, 100);
  }

  function rows() {
    var arr = [];
    document.querySelectorAll('#table-body tr').forEach(function (tr) {
      arr.push(tr.firstChild.textContent.replace(' (вы)', ''));
    });
    return arr;
  }

  setTimeout(function () {
    document.getElementById('start-button').click();

    waitMain(function () {
      var st = window.__game.state();
      var seat = window.__game.seat();
      var n = st.players.length;
      var startSeat = st.startSeat;

      var expected = [];
      for (var k = 0; k < n; k++) expected.push(st.players[(startSeat + k) % n].name);

      add('первым ходит: ' + st.players[st.turn].name + ' (стартовое место ' + startSeat + ')');
      add('строки: ' + rows().join(' > '));
      add('ожидали: ' + expected.join(' > '));
      add('совпало: ' + (rows().join(',') === expected.join(',')));
      add('моя строка: ' + (rows().indexOf(st.players[seat].name) + 1) + ' из ' + n);
      add('строка хода: ' + document.getElementById('turn-info').textContent.slice(0, 120));
      done();
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/orderprobe.html', html, 'utf8');
console.log('проверка создана');
