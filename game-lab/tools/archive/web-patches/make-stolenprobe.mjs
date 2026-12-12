/* Проверка таблицы: порядок строк по очереди хода, отдельная таблица ворованных способностей. */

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

      /* добавляем «украденную» способность */
      me.abilities.push({ id: 'test-steal', name: 'Взлом протокола', cost: 2, stolen: true, stolenFrom: 'Хром', ops: [{ t: 'energy', who: 'self', n: 1 }] });
      st.turn = seat;
      window.__game.finish();

      /* порядок строк */
      var names = [];
      document.querySelectorAll('#table-body tr').forEach(function (tr) {
        names.push(tr.firstChild.textContent.replace(' (вы)', ''));
      });
      var expect = [];
      for (var k = 0; k < st.players.length; k++) expect.push(st.players[(st.turn + k) % st.players.length].name);
      add('порядок: ' + names.join(' > '));
      add('ожидали: ' + expect.join(' > '));

      var stolenTable = document.getElementById('stolen-table');
      var stolenRows = [];
      document.querySelectorAll('#stolen-body tr').forEach(function (tr) { stolenRows.push(tr.textContent); });
      add('ворованные видны: ' + (stolenTable && !stolenTable.hidden) + ', строк: ' + stolenRows.length);
      add('строка: ' + (stolenRows[0] || 'нет'));

      var abilities = [];
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('Способность') >= 0) abilities.push(b.textContent);
      });
      if (abilities.length) abilities[0].click();
      var options = [];
      document.querySelectorAll('#actions button').forEach(function (b) { options.push(b.textContent); });
      add('в меню: ' + (options.filter(function (t) { return t.indexOf('украденная') >= 0; })[0] || 'нет метки'));

      done();
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/stolenprobe.html', html, 'utf8');
console.log('проверка создана');
