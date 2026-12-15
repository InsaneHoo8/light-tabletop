/* Проверка: что читается при Tab на странице персонажей */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/characters.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var out = [];
  function pressTab() {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', keyCode: 9, bubbles: true, cancelable: true }));
  }
  function info() {
    var el = document.activeElement;
    if (!el) return 'нет';
    var label = el.getAttribute('aria-label') || (el.textContent || '').replace(/\\s+/g, ' ').trim();
    return el.tagName + (el.className ? '.' + el.className : '') + ' "' + label.slice(0, 70) + '"';
  }

  setTimeout(function () {
    for (var i = 0; i < 12; i++) {
      pressTab();
      out.push((i + 1) + ': ' + info() + ' | объявлено: "' +
        (document.getElementById('announce').textContent || '').slice(0, 60) + '"');
    }
    document.getElementById('probe').textContent = out.join(' || ');
  }, 900);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/charsprobe.html', html, 'utf8');
console.log('проверка создана');
