import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var out = [];
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    var start = document.getElementById('start-button');
    if (start && start.disabled) {
      try {
        var toggle = document.getElementById('char-toggle');
        if (toggle && toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
        var first = document.querySelector('#char-list [role="radio"]');
        if (first) first.click();
      } catch (e) {}
    }
    if (start && !start.disabled && tries < 5) { start.click(); }

    var st = window.__game && window.__game.state();
    if (st && st.phase === 'pick') {
      var btn = document.querySelector('#actions button[data-draft]');
      if (btn) btn.click();
    }
    if (st && st.phase === 'main') {
      clearInterval(timer);
      try {
        out.push('шапка пулов: ' + !!document.getElementById('pools-body'));
        var rows = [];
        document.querySelectorAll('#pools-body tr').forEach(function (tr) {
          rows.push(tr.textContent.replace(/\\s+/g, ' ').trim());
        });
        out.push('таблица пулов: ' + rows.join(' | '));
        out.push('мои пулы: ' + document.getElementById('pools-mine').textContent.slice(0, 200));
        out.push('подсказка: ' + document.getElementById('pools-help').textContent.slice(0, 80));

        /* подставим состояние Подкупа и проверим таблицу состояний */
        var q = st.players[st.turn === window.__game.seat() ? 1 : 0];
        q.noAttack = 1;
        q.noAttackBy = 'Подкуп (Мирай)';
        q.noAbilities = 1;
        q.noAbilitiesBy = 'Подкуп (Мирай)';
        q.marked = 3; q.markOwner = 0;
        q.auditBonus = 2; q.auditOwner = 0;
        window.__game.finish();
        var states = [];
        document.querySelectorAll('#buffs-body tr').forEach(function (tr) {
          states.push(tr.textContent.replace(/\\s+/g, ' ').trim());
        });
        out.push('состояния: ' + states.join(' | '));
      } catch (err) {
        out.push('ошибка: ' + err.message);
      }
      document.getElementById('probe').textContent = out.join(' || ');
    }
    if (tries > 300) {
      clearInterval(timer);
      document.getElementById('probe').textContent = 'не дождались: ' + JSON.stringify(window.__game && window.__game.state() && window.__game.state().phase);
    }
  }, 80);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/poolsprobe.html', html, 'utf8');
console.log('проверка создана');
