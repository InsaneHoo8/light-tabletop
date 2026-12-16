import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var started = false;
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    var start = document.getElementById('start-button');
    if (!started && start) {
      if (start.disabled) {
        try {
          var toggle = document.getElementById('char-toggle');
          if (toggle && toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
          var first = document.querySelector('#char-list [role="radio"]');
          if (first) first.click();
        } catch (e) {}
      } else {
        start.click();
        started = true;
      }
    }
    var st = window.__game && window.__game.state();
    if (st && st.phase === 'pick') {
      var btn = document.querySelector('#actions button[data-draft]');
      if (btn) btn.click();
    }
    if (st && st.phase === 'main') {
      clearInterval(timer);
      setTimeout(function () {
        try {
          var out = [];
          var rows = [];
          document.querySelectorAll('#table-body tr').forEach(function (tr) { rows.push(tr.getAttribute('aria-label')); });
          out.push('боец: ' + rows.join(' || '));
          var rows2 = [];
          document.querySelectorAll('#buffs-body tr').forEach(function (tr) { rows2.push(tr.getAttribute('aria-label')); });
          out.push('состояния: ' + rows2.join(' || '));
          var rows3 = [];
          document.querySelectorAll('#pools-body tr').forEach(function (tr) { rows3.push(tr.getAttribute('aria-label')); });
          out.push('пулы: ' + rows3.join(' || '));
          var h3s = [];
          document.querySelectorAll('#game h3').forEach(function (h) { h3s.push(h.textContent + ' [tabindex=' + h.getAttribute('tabindex') + ']'); });
          out.push('заголовки: ' + h3s.join(' | '));
          var desc = document.querySelector('#game h3 + p');
          out.push('описание: ' + (desc ? desc.textContent.slice(0, 40) + ' [tabindex=' + desc.getAttribute('tabindex') + ']' : 'нет'));
          document.getElementById('probe').textContent = out.join(' || ');
        } catch (err) {
          document.getElementById('probe').textContent = 'ошибка: ' + err.message;
        }
      }, 300);
    }
    if (tries > 300) {
      clearInterval(timer);
      document.getElementById('probe').textContent = 'не дождались';
    }
  }, 80);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/tableprobe.html', html, 'utf8');
console.log('проверка создана');
