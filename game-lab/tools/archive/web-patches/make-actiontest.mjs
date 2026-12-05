/* Проверка: дополнительные действия от артефактов работают в интерфейсе. */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var out = [];
  function add(x) { out.push(x); }
  function done() { document.getElementById('probe').textContent = out.join(' | '); }
  function key(code, k) { document.dispatchEvent(new KeyboardEvent('keydown', { code: code, key: k, bubbles: true })); }

  function startAndDraft() {
    document.getElementById('start-button').click();
    var guard = 0;
    while (window.__game.state().phase === 'pick' && guard++ < 40) {
      var b = document.querySelectorAll('#actions button');
      if (!b.length) break;
      b[0].click();
    }
  }

  setTimeout(function () {
    startAndDraft();
    setTimeout(function () {
      var st = window.__game.state();
      add('фаза ' + st.phase + ', ход ' + st.turn + ', мой ' + window.__game.seat());

      /* подкладываем нейростимулятор в руку */
      var me = st.players[window.__game.seat()];
      me.hand = ['neyrostim'];
      me.mental = 10;
      me.mana = 10;

      var buttons = document.querySelectorAll('#actions button');
      var artifactBtn = null;
      for (var i = 0; i < buttons.length; i++) {
        if (buttons[i].textContent.indexOf('Применить артефакт') >= 0) artifactBtn = buttons[i];
      }
      if (!artifactBtn) { add('нет кнопки артефакта'); done(); return; }
      artifactBtn.click();

      var opts = document.querySelectorAll('#options button');
      add('вариантов артефакта: ' + opts.length);
      if (opts.length) opts[0].click();

      setTimeout(function () {
        var after = window.__game.state();
        var act = document.querySelectorAll('#actions button').length;
        add('после нейростимулятора: ход ' + after.turn + ', кнопок действий ' + act + ', в запасе ' + after.players[after.turn].extraActions);
        done();
      }, 400);
    }, 700);
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/actiontest.html', html, 'utf8');
console.log('проверочная страница создана');
