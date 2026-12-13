/* Проверка: боты берут всех персонажей, включая Мирай и Жюльена. */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var counts = {};
  var runs = 40;

  function row() {
    var buttons = document.querySelectorAll('button.char');
    return buttons;
  }

  function startOnce(k) {
    var buttons = row();
    if (buttons.length) buttons[0].click();
    document.getElementById('start-button').click();

    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var st = window.__game && window.__game.state();
      if (st && st.phase !== 'pick') {
        clearInterval(timer);
        st.players.forEach(function (p) { counts[p.name] = (counts[p.name] || 0) + 1; });

        /* назад в меню */
        window.__game.exitToMenu ? window.__game.exitToMenu() : document.getElementById('exit-button').click();
        setTimeout(function () {
          if (k + 1 < runs) startOnce(k + 1);
          else finish();
        }, 120);
        return;
      }
      if (tries > 200) { clearInterval(timer); finish(); }
    }, 30);
  }

  function finish() {
    var out = [];
    Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).forEach(function (n) {
      out.push(n + ': ' + counts[n]);
    });
    document.getElementById('probe').textContent = 'партий ' + runs + ' | ' + out.join(', ');
  }

  setTimeout(function () { startOnce(0); }, 500);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/lineupprobe.html', html, 'utf8');
console.log('проверка создана');
