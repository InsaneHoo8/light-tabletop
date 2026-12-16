import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  setTimeout(function () {
    try {
      var start = document.getElementById('start-button');
      if (start.disabled) {
        var toggle = document.getElementById('char-toggle');
        toggle.click();
        var first = document.querySelector('#char-list [role="radio"]');
        if (first) first.click();
      }
      start.click();
    } catch (err) {
      document.getElementById('probe').textContent = 'ошибка запуска: ' + err.message;
      return;
    }

    setTimeout(function () {
      var out = [
        'заголовок: ' + document.getElementById('turn-h').textContent,
        'строка хода: ' + document.getElementById('turn-info').textContent,
        'статус: ' + (document.getElementById('status-line').textContent || '').slice(0, 90),
        'выбор: ' + (document.getElementById('prompt').textContent || '').slice(0, 70)
      ];
      document.getElementById('probe').textContent = out.join(' | ');
    }, 1500);
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/draftprobe.html', html, 'utf8');
console.log('проверка создана');
