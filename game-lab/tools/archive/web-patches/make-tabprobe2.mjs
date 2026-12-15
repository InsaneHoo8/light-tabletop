/* Проверка чтения с клавиатуры: меню, строки таблиц, ссылки */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<iframe id="chars" src="characters.html" style="width:1px;height:1px;border:0"></iframe>
<script>
(function () {
  var out = [];
  function add(x) { out.push(x); }
  function done() { document.getElementById('probe').textContent = out.join(' | '); }

  setTimeout(function () {
    var startP = document.querySelector('#start p');
    add('главное меню: абзац tabindex=' + (startP ? startP.getAttribute('tabindex') : 'нет'));

    var link = document.querySelector('.pages-links a');
    add('ссылка меню: tabindex=' + (link ? link.getAttribute('tabindex') : 'нет') + ', текст="' + (link ? link.textContent : 'нет') + '"');

    var helpP = document.querySelector('#help p');
    add('помощь: абзац tabindex=' + (helpP ? helpP.getAttribute('tabindex') : 'нет'));

    var charsDoc = document.getElementById('chars').contentDocument;
    if (charsDoc) {
      charsDoc.querySelector('details summary').click();
      var cell = charsDoc.querySelector('.pages-table tbody td, .pages-table tbody th');
      add('персонажи: первая ячейка tabindex=' + (cell ? cell.getAttribute('tabindex') : 'нет') +
          ', aria-label="' + (cell ? cell.getAttribute('aria-label') : 'нет') + '"');

      var trFocus = charsDoc.querySelectorAll('.pages-table tbody tr[tabindex]').length;
      add('строк с tabindex: ' + trFocus);
    }

    /* игровая таблица */
    window.__game && window.__game.state();
    var tg = document.querySelector('#table-body tr');
    add('игровая таблица: строк ' + document.querySelectorAll('#table-body tr').length);
    done();
  }, 1100);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/tabprobe2.html', html, 'utf8');
console.log('проверка создана');
