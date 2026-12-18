import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var started = false, tries = 0, phase = 0, pickedId = null, before = null;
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
    if (!st) return;
    var seat = window.__game.seat();

    if (phase === 0 && st.phase === 'pick') {
      var btn = document.querySelector('#actions button[data-draft]');
      if (btn && document.getElementById('turn-info') && document.getElementById('turn-info').textContent.indexOf('Осталось') >= 0) {
        var opts = window.Engine.pickOptions(st);
        pickedId = opts[0].id;
        before = st.players[seat].abilities.length;
        btn.click();
        phase = 1;
      }
    } else if (phase === 1 && st.phase === 'pick') {
      var undo = document.querySelector('#actions button.undo-pick');
      var canPick = document.querySelector('#actions button[data-draft]');
      if (undo && canPick) {
        var hand = st.players[seat].abilities.length;
        var poolHas = st.players[seat].pool.some(function (a) { return a.id === pickedId; });
        var undoText = undo.textContent;
        phase = 2;
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true }));
        setTimeout(function () {
          var st2 = window.__game.state();
          var hand2 = st2.players[seat].abilities.length;
          var poolHas2 = st2.players[seat].pool.some(function (a) { return a.id === pickedId; });
          document.getElementById('probe').textContent =
            'взял: рука ' + hand + ', в пуле ' + poolHas + ' | кнопка: "' + undoText + '" | после Escape: рука ' + hand2 +
            ', карта в пуле ' + poolHas2 + ' | статус: ' + document.getElementById('status-line').textContent.slice(0, 120);
        }, 250);
      }
    }
    if (tries > 400) { clearInterval(timer); document.getElementById('probe').textContent = 'не дождались, фаза ' + phase; }
  }, 80);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/undoprobe.html', html, 'utf8');
console.log('проверка создана');
