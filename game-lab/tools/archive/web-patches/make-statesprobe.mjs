import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var started = false, tries = 0;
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
      } else { start.click(); started = true; }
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
          var rows = [];
          document.querySelectorAll('#table-body tr').forEach(function (tr) {
            rows.push((tr.className || 'stat') + ': ' + (tr.getAttribute('aria-label') || '').slice(0, 70));
          });
          var out = [];
          out.push('строк ' + rows.length + ': ' + rows.join(' || '));
          out.push('отдельная таблица состояний: ' + !!document.getElementById('buffs-body'));
          out.push('заголовок состояний отдельный: ' + !!document.querySelector('#game h3'));
          var desc = null;
          document.querySelectorAll('#game p').forEach(function (p) { if (p.textContent.indexOf('Под каждым бойцом') >= 0) desc = p; });
          out.push('пояснение: ' + (desc ? 'есть, tabindex=' + desc.getAttribute('tabindex') : 'нет'));
          document.getElementById('probe').textContent = out.join(' || ');
        } catch (err) { document.getElementById('probe').textContent = 'ошибка: ' + err.message; }
      }, 300);
    }
    if (tries > 400) { clearInterval(timer); document.getElementById('probe').textContent = 'не дождались'; }
  }, 80);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/statesprobe.html', html, 'utf8');
console.log('проверка создана');
