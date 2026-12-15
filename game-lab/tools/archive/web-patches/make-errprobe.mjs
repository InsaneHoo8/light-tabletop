/* Проверка: нет ли ошибок на главной и считаются ли фокусируемые элементы */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var errors = [];
  window.addEventListener('error', function (e) { errors.push(String(e.message)); });

  setTimeout(function () {
    var focusable = document.querySelectorAll('[tabindex="0"], button, a[href], summary');
    var visible = 0;
    focusable.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) visible++;
    });
    document.getElementById('probe').textContent =
      'ошибок: ' + (errors.length ? errors.join(' ; ') : 'нет') +
      ' | фокусируемых: ' + focusable.length +
      ' | видимых: ' + visible +
      ' | в меню: ' + document.querySelectorAll('#start [tabindex="0"]').length +
      ' | скрипт app: ' + (typeof window.__game);
  }, 900);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/errprobe.html', html, 'utf8');
console.log('проверка создана');
