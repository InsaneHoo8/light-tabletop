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

  function draftThen(cb) {
    var waited = 0;
    var timer = setInterval(function () {
      waited += 100;
      var st = window.__game.state();
      if (st.phase === 'main' || waited > 6000) {
        clearInterval(timer);
        cb();
        return;
      }
      var buttons = document.querySelectorAll('#actions button');
      if (st.phase === 'pick' && buttons.length) buttons[0].click();
    }, 100);
  }

  setTimeout(function () {
    document.getElementById('start-button').click();

    draftThen(function () {
      var st = window.__game.state();
      add('фаза ' + st.phase + ', ход ' + st.turn + ', моё место ' + window.__game.seat());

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
      if (!opts.length) { done(); return; }
      opts[0].click();

      setTimeout(function () {
        var after = window.__game.state();
        var act = document.querySelectorAll('#actions button').length;
        add('после нейростимулятора: ход ' + after.turn + ', моё место ' + window.__game.seat() +
            ', кнопок действий ' + act + ', в запасе ' + after.players[window.__game.seat()].extraActions);
        done();
      }, 500);
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/actiontest.html', html, 'utf8');
console.log('проверочная страница обновлена');
