/* Проверка трёх изменений: панель выбора на месте действий, кнопка выхода, случайный первый ход. */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var out = [];
  function add(x) { out.push(x); }
  function done() { document.getElementById('probe').textContent = out.join(' | '); }

  function waitMain(cb) {
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var st = window.__game && window.__game.state();
      if (st && st.phase === 'pick') {
        var b = document.querySelectorAll('#actions button');
        if (b.length) b[0].click();
        return;
      }
      if (st && st.phase === 'main') { clearInterval(timer); cb(); return; }
      if (tries > 120) { clearInterval(timer); add('не дождались боя'); done(); }
    }, 100);
  }

  setTimeout(function () {
    document.getElementById('start-button').click();

    waitMain(function () {
      var st = window.__game.state();
      var seat = window.__game.seat();
      add('место игрока: ' + seat + ', первый ход у ' + st.turn);
      add('exit-кнопка есть: ' + !!document.getElementById('exit-button'));

      /* отдаём ход себе, чтобы проверить панель */
      var mySeat = seat;
      st.turn = mySeat;
      window.__game.finish();
      var actionsCount = document.querySelectorAll('#actions button').length;
      add('кнопок действий: ' + actionsCount);

      /* открываем выбор способности или артефакта */
      var target = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        var t = b.textContent;
        if (!target && (t.indexOf('Способность') >= 0 || t.indexOf('Применить артефакт') >= 0)) target = b;
      });

      if (!target) { add('нет кнопки для выбора'); done(); return; }
      target.click();

      var panel = document.querySelectorAll('#actions button');
      var optionsBlock = document.querySelectorAll('#options button');
      add('после клика: кнопок в панели действий ' + panel.length + ', в отдельном блоке ' + optionsBlock.length);
      add('последняя кнопка: ' + (panel.length ? panel[panel.length - 1].textContent : 'нет'));

      /* назад */
      var back = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('Назад') >= 0) back = b;
      });
      if (back) back.click();
      add('после «Назад» кнопок действий: ' + document.querySelectorAll('#actions button').length);

      /* выход в меню */
      document.getElementById('exit-button').click();
      add('после выхода: меню открыто ' + (!document.getElementById('start').hidden) + ', бой скрыт ' + document.getElementById('game').hidden);

      done();
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/uitest.html', html, 'utf8');
console.log('проверка интерфейса создана');
