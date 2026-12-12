/* Проверка: записи журнала идут сразу под заголовком «Журнал боя». */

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
      var autoBox = document.getElementById('auto-bots');
      if (autoBox) autoBox.checked = false;

      st.turn = window.__game.seat();
      window.__game.finish();

      /* берём артефакт, чтобы появилась запись */
      var btn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (!btn && b.textContent.indexOf('Взять артефакт') >= 0) btn = b;
      });
      if (btn) { btn.click(); }

      setTimeout(function () {
        var log = document.getElementById('log');
        var prev = log.previousElementSibling;
        add('перед журналом: ' + (prev ? prev.tagName + ' «' + prev.textContent.slice(0, 20) + '»' : 'нет'));
        add('записей в журнале: ' + log.children.length);
        add('первая запись: ' + (log.children[0] ? log.children[0].textContent.slice(0, 60) : 'нет'));
        done();
      }, 400);
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/logprobe.html', html, 'utf8');
console.log('проверка создана');
