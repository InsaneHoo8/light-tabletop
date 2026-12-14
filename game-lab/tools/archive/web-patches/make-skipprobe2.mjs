/* Проверка меню пропуска, созданного самим движком. */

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
      if (tries > 150) { clearInterval(timer); add('не дождались'); done(); }
    }, 60);
  }

  setTimeout(function () {
    document.getElementById('start-button').click();

    waitMain(function () {
      try {
        var E = window.Engine;
        var st = window.__game.state();
        var seat = window.__game.seat();
        var me = st.players[seat];

        var autoBox = document.getElementById('auto-bots');
        if (autoBox) autoBox.checked = false;

        me.abilities.push({ id: 'purge-test', name: 'Превозмогание боли', cost: 1, ops: [{ t: 'purge' }] });
        me.mana = 6;

        var caster = null;
        for (var i = 0; i < st.players.length; i++) if (i !== seat && st.players[i].alive) { caster = i; break; }

        st.players[caster].abilities = [{ id: 'freeze', name: 'Протокол «Заморозка»', cost: 1, target: true, ops: [{ t: 'skip', who: 'target' }] }];
        st.players[caster].mana = 4;

        st.turn = caster;
        st.phase = 'main';
        var r = E.apply(st, 'ability', { ability: 0, target: seat });
        add('заморозка: ' + (r.ok ? 'ок' : r.text));

        /* прокручиваем ходы, пока очередь не дойдёт до нас */
        for (var k = 0; k < 4 && st.turn !== seat; k++) {
          st.phase = 'main';
          var pass = E.apply(st, 'pass', {});
          if (!pass.ok) break;
        }

        add('ход: ' + st.turn + ' (мой ' + seat + '), pendingSkip: ' + (st.pendingSkip ? 'есть' : 'нет'));

        window.__game.step();

        var labels = [];
        document.querySelectorAll('#actions button').forEach(function (b) { labels.push(b.textContent); });
        add('кнопки: ' + labels.join(' / '));
        add('подсказка: ' + document.getElementById('prompt').textContent);
        done();
      } catch (err) {
        add('ошибка: ' + err.message);
        done();
      }
    });
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/skipprobe2.html', html, 'utf8');
console.log('проверка создана');
