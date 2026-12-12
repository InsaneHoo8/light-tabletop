/* Проверка: строки таблицы стоят на месте, но текущий ход подсвечен. */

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

  function rowNames() {
    var names = [];
    document.querySelectorAll('#table-body tr').forEach(function (tr) {
      names.push(tr.firstChild.textContent.replace(' (вы)', ''));
    });
    return names.join(' > ');
  }

  function currentRow() {
    var tr = document.querySelector('#table-body tr.current');
    return tr ? tr.firstChild.textContent.replace(' (вы)', '') : 'нет';
  }

  setTimeout(function () {
    document.getElementById('start-button').click();

    waitMain(function () {
      var st = window.__game.state();
      var autoBox = document.getElementById('auto-bots');
      if (autoBox) autoBox.checked = false;

      var first = rowNames();
      add('порядок при первом ходе: ' + first);
      add('текущий: ' + currentRow());

      /* передаём ход другому и смотрим снова */
      var next = (st.turn + 1) % st.players.length;
      st.turn = next;
      window.__game.finish();

      var second = rowNames();
      add('порядок после смены хода: ' + second);
      add('текущий: ' + currentRow());
      add('порядок не изменился: ' + (first === second));

      done();
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/statictable.html', html, 'utf8');
console.log('проверка создана');
