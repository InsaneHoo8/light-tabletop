/* Проверяет настоящую страницу игры: свёрнут ли список после выбора. */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var steps = [];
  function key(ch, el) {
    (el || document).dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true }));
  }
  function report() { document.getElementById('probe').textContent = steps.join(' | '); }

  setTimeout(function () {
    var list = document.getElementById('char-list');
    var toggle = document.getElementById('char-toggle');
    var cs = getComputedStyle(list);
    steps.push('при загрузке виден: ' + (cs.display !== 'none') + ', высота ' + Math.round(list.getBoundingClientRect().height));

    toggle.focus();
    key('Enter', toggle);
    steps.push('после открытия высота ' + Math.round(list.getBoundingClientRect().height) + ', скрыт ' + list.hidden);

    var chars = document.querySelectorAll('button.char');
    var target = chars[3];
    target.focus();
    key('Enter', target);
    var cs2 = getComputedStyle(list);
    steps.push('после выбора скрыт: ' + list.hidden + ', видим: ' + (cs2.display !== 'none') + ', высота ' + Math.round(list.getBoundingClientRect().height));
    steps.push('подпись: ' + toggle.textContent.slice(0, 45));
    report();
  }, 800);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/probe.html', html, 'utf8');
console.log('проверочная копия настоящей страницы создана');
