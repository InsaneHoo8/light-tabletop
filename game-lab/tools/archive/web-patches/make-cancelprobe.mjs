/* Проверка отмены выбора: до выбора можно, после — нельзя */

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

  function buttons() {
    var labels = [];
    document.querySelectorAll('#actions button').forEach(function (b) { labels.push(b.textContent.slice(0, 40)); });
    return labels.join(' / ');
  }

  setTimeout(function () {
    document.getElementById('start-button').click();

    waitMain(function () {
      try {
        var st = window.__game.state();
        var seat = window.__game.seat();
        var me = st.players[seat];
        var card = window.GameData.CHARACTERS.find(function (c) { return c.id === 'mirai'; })
          .abilities.find(function (a) { return a.id === 'insayd'; });

        var autoBox = document.getElementById('auto-bots');
        if (autoBox) autoBox.checked = false;

        me.abilities.push(JSON.parse(JSON.stringify(card)));
        me.mana = 8;
        me.hand = [me.hand.length ? me.hand[0] : 'klinok', 'berserk'];
        st.turn = seat;
        st.phase = 'main';
        window.__game.finish();

        var manaBefore = me.mana;
        var handBefore = me.hand.length;

        function click(text) {
          var btn = null;
          document.querySelectorAll('#actions button').forEach(function (b) {
            if (!btn && b.textContent.indexOf(text) >= 0) btn = b;
          });
          if (btn) btn.click();
          return !!btn;
        }

        click('Способность');
        click('Инсайдерская сделка');

        add('выбор сброса: ' + buttons().slice(0, 60));

        /* Escape до выбора артефакта — отмена */
        document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape', bubbles: true }));

        var afterCancel = window.__game.state();
        add('после отмены: ожидание ' + !!afterCancel.pendingDiscard +
            ', менталка ' + afterCancel.players[seat].mana + ' (было ' + manaBefore + ')' +
            ', артефактов ' + afterCancel.players[seat].hand.length + ' (было ' + handBefore + ')' +
            ', способностей ' + afterCancel.players[seat].abilities.length);

        /* заново: применяем и выбираем артефакт, потом Escape в меню способностей */
        click('Способность');
        click('Инсайдерская сделка');
        click('Сбросить');

        var afterDiscard = window.__game.state();
        add('после сброса: ожидание способностей ' + !!afterDiscard.pendingAbility);

        document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape', bubbles: true }));

        var afterCancel2 = window.__game.state();
        add('после Escape в меню способностей: ожидание ' + !!afterCancel2.pendingAbility +
            ', артефактов ' + afterCancel2.players[seat].hand.length);

        /* заново: выбор артефакта, выбор способности */
        click('Способность');
        click('Инсайдерская сделка');
        click('Сбросить');
        var pick = null;
        document.querySelectorAll('#actions button').forEach(function (b) {
          if (!pick && b.textContent.indexOf('Назад') < 0) pick = b;
        });
        pick.click();

        var locked = window.__game.state();
        add('после первого выбора: chosen=' + (locked.pendingAbility ? locked.pendingAbility.chosen : 'нет'));

        document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape', bubbles: true }));

        var afterLocked = window.__game.state();
        add('после Escape: ожидание ' + !!afterLocked.pendingAbility + ', кнопок ' + document.querySelectorAll('#actions button').length);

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
fs.writeFileSync('game-lab/web/cancelprobe.html', html, 'utf8');
console.log('проверка создана');
