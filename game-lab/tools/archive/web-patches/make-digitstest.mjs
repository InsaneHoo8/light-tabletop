/* Проверка цифр в описаниях и порядка колонок. */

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
      if (tries > 120) { clearInterval(timer); add('не дождались'); done(); }
    }, 100);
  }

  setTimeout(function () {
    document.getElementById('start-button').click();

    waitMain(function () {
      var st = window.__game.state();
      var seat = window.__game.seat();
      var me = st.players[seat];

      var autoBox = document.getElementById('auto-bots');
      if (autoBox) autoBox.checked = false;
      st.turn = seat;

      /* руки с описаниями: способность Григория и артефакт дедлайн */
      me.abilities = [JSON.parse(JSON.stringify(window.GameData.CHARACTERS.find(function (c) { return c.id === 'grigori'; }).abilities.find(function (a) { return a.id === 'raspil'; })))];
      me.hand = ['dedlayn'];
      me.mana = 10;
      me.mental = 10;
      window.__game.finish();

      var labels = [];
      document.querySelectorAll('#actions button').forEach(function (b) { labels.push(b.textContent); });
      var ability = labels.filter(function (t) { return t.indexOf('Распил') >= 0; })[0] || '';
      add('способность: ' + ability.slice(0, 90));

      var artBtn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('Применить артефакт') >= 0) artBtn = b;
      });
      artBtn.click();
      var artLabels = [];
      document.querySelectorAll('#actions button').forEach(function (b) { artLabels.push(b.textContent); });
      add('артефакт: ' + (artLabels[0] || '').slice(0, 90));

      /* порядок колонок в таблице */
      var caps = [];
      document.querySelectorAll('table thead th').forEach(function (th) { caps.push(th.textContent); });
      add('колонки: ' + caps.join(', '));

      done();
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/digitstest.html', html, 'utf8');
console.log('проверка цифр создана');
