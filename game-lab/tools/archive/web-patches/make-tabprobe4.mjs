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
      } else { start.click(); started = true; }
    }
    var st = window.__game && window.__game.state();
    if (st && st.phase === 'pick') {
      var btn = document.querySelector('#actions button[data-draft]');
      if (btn) btn.click();
    }
    if (st && st.phase === 'main') {
      clearInterval(timer);
      setTimeout(runTabs, 300);
    }
    if (tries > 300) { clearInterval(timer); document.getElementById('probe').textContent = 'не дождались'; }
  }, 80);

  function runTabs() {
    var out = [];
    var n = 0;
    function step() {
      if (n >= 34) { document.getElementById('probe').textContent = out.join(' || '); return; }
      n++;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', keyCode: 9, bubbles: true, cancelable: true }));
      var el = document.activeElement;
      var label = el ? (el.getAttribute('aria-label') || (el.textContent || '').replace(/\\s+/g, ' ').trim()) : '';
      out.push(n + ': ' + (el ? el.tagName : 'нет') + ' "' + label.slice(0, 48) + '"');
      setTimeout(step, 15);
    }
    step();
  }
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/tabprobe4.html', html, 'utf8');
console.log('проверка создана');
