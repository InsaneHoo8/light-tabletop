/* Проверка пассивки в бою на настоящей странице. */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var steps = [];
  function add(x) { steps.push(x); }
  function finish() { document.getElementById('probe').textContent = steps.join(' | '); }
  function key(ch) { document.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true })); }

  setTimeout(function () {
    var chars = document.querySelectorAll('button.char');
    var grog = -1;
    for (var i = 0; i < chars.length; i++) if (chars[i].textContent.indexOf('Грог') >= 0) grog = i;
    add('пассивка в списке: ' + (chars[grog].textContent.indexOf('Пассивка') >= 0));
    chars[grog].click();
    document.getElementById('start-button').click();

    var guard = 0;
    while (window.__game.state().phase === 'pick' && guard++ < 40) {
      var b = document.querySelectorAll('#actions button');
      if (!b.length) break;
      b[0].click();
    }

    setTimeout(function () {
      var line = document.getElementById('my-character');
      add('строка о персонаже: ' + (line && line.textContent.indexOf('Пассивка') >= 0 ? 'есть' : 'нет'));
      add('текст: ' + (line ? line.textContent.slice(0, 70) : ''));

      key('p');
      var status = document.getElementById('status-line').textContent;
      add('клавиша P: ' + (status.indexOf('Пассивка') >= 0 ? 'читает пассивку' : 'молчит'));

      key('s');
      var status2 = document.getElementById('status-line').textContent;
      add('клавиша S: ' + (status2.indexOf('пассивка') >= 0 ? 'включает пассивку' : 'без пассивки'));

      finish();
    }, 900);
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/passiveprobe.html', html, 'utf8');
console.log('проверочная страница создана');
