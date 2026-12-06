/* Проверка английской страницы в браузере. */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index-en.html', 'utf8');

const probe = `
<p id="probe">checking</p>
<script>
(function () {
  var out = [];
  function add(x) { out.push(x); }
  function done() { document.getElementById('probe').textContent = out.join(' | '); }

  setTimeout(function () {
    var chars = document.querySelectorAll('button.char');
    add('characters: ' + chars.length);
    if (chars.length) add('first: ' + chars[0].textContent.slice(0, 60));

    var toggle = document.getElementById('char-toggle');
    add('toggle: ' + (toggle ? toggle.textContent.slice(0, 40) : 'none'));

    document.getElementById('start-button').click();

    var waited = 0;
    var timer = setInterval(function () {
      waited += 100;
      var st = window.__game && window.__game.state();
      if (!st) { clearInterval(timer); add('no state'); done(); return; }
      var buttons = document.querySelectorAll('#actions button');
      if (st.phase === 'pick' && buttons.length) { buttons[0].click(); return; }
      if (st.phase === 'main' || waited > 6000) {
        clearInterval(timer);
        add('phase: ' + st.phase);
        var acts = document.querySelectorAll('#actions button');
        add('actions: ' + acts.length);
        if (acts.length) add('first action: ' + acts[0].textContent.slice(0, 70));
        add('turn info: ' + document.getElementById('turn-info').textContent.slice(0, 90));
        add('my char: ' + document.getElementById('my-character').textContent.slice(0, 90));
        done();
      }
    }, 100);
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/index-en-test.html', html, 'utf8');
console.log('тестовая страница создана');
