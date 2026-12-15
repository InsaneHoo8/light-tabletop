/* Проверка: Tab переводит фокус и озвучивает текст */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var out = [];
  function add(x) { out.push(x); }
  function done() { document.getElementById('probe').textContent = out.join(' | '); }

  function pressTab(shift) {
    document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Tab', code: 'Tab', keyCode: 9, which: 9,
      shiftKey: !!shift, bubbles: true, cancelable: true
    }));
  }

  function activeInfo() {
    var el = document.activeElement;
    if (!el) return 'нет';
    return el.tagName + ': ' + (el.getAttribute('aria-label') || (el.textContent || '').replace(/\\s+/g, ' ').trim()).slice(0, 60);
  }

  setTimeout(function () {
    try {
      pressTab(false);
      add('1-й Tab: ' + activeInfo());
      pressTab(false);
      add('2-й Tab: ' + activeInfo());
      pressTab(false);
      add('3-й Tab: ' + activeInfo());

      setTimeout(function () {
        add('объявление: ' + (document.getElementById('announce').textContent || 'пусто').slice(0, 70));
        pressTab(true);
        add('Shift+Tab назад: ' + activeInfo());
        done();
      }, 150);
    } catch (err) {
      add('ошибка: ' + err.message);
      done();
    }
  }, 900);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/tabprobe3.html', html, 'utf8');
console.log('проверка создана');
