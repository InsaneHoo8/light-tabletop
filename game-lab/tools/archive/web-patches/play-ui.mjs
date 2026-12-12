/* Играет партию за Григория прямо в интерфейсе и собирает наблюдения.

   node game-lab/web/play-ui.mjs — создаёт playprobe.html
*/

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<pre id="trace" style="white-space:pre-wrap"></pre>
<script>
(function () {
  var notes = [];
  var trace = [];
  function note(x) { notes.push(x); }
  function log(x) { trace.push(x); }
  function flush() {
    document.getElementById('probe').textContent = notes.join(' | ');
    document.getElementById('trace').textContent = trace.join('\\n');
  }

  function texts(sel) {
    var out = [];
    document.querySelectorAll(sel).forEach(function (el) { out.push(el.textContent.trim()); });
    return out;
  }

  function checkDirty(where) {
    var body = document.body.innerText;
    ['undefined', 'NaN', 'null'].forEach(function (bad) {
      if (body.indexOf(bad) >= 0) note('на экране есть ' + bad + ' (' + where + ')');
    });
  }

  function myTurn() {
    var st = window.__game && window.__game.state();
    return st && st.turn === window.__game.seat() && !st.pendingDeck && !st.pendingDiscard && !st.pendingChoice && !st.pendingSkip;
  }

  function clickFirst(pred) {
    var buttons = document.querySelectorAll('#actions button');
    for (var i = 0; i < buttons.length; i++) {
      if (!buttons[i].disabled && pred(buttons[i].textContent)) { buttons[i].click(); return true; }
    }
    return false;
  }

  function draft() {
    var st = window.__game.state();
    if (st.phase !== 'pick') return false;
    var buttons = document.querySelectorAll('#actions button');
    if (!buttons.length) return false;
    buttons[0].click();
    return true;
  }

  function act() {
    var st = window.__game.state();
    if (!st) return false;

    if (st.pendingDeck) { clickFirst(function (t) { return t.indexOf('Взять') >= 0; }); return true; }
    if (st.pendingDiscard) { clickFirst(function (t) { return t.indexOf('Сбросить') >= 0; }); return true; }
    if (st.pendingChoice) { clickFirst(function (t) { return t.indexOf('шесть урона') >= 0; }); return true; }
    if (st.pendingSkip) { clickFirst(function (t) { return t.indexOf('Пропустить') >= 0; }); return true; }

    if (st.turn !== window.__game.seat()) return false;

    /* сначала взять артефакт, потом атаковать */
    if (clickFirst(function (t) { return t.indexOf('Взять артефакт') >= 0; })) return true;
    if (clickFirst(function (t) { return t.indexOf('Атаковать соседа') >= 0; })) return true;
    if (clickFirst(function (t) { return t.indexOf('Применить артефакт') >= 0; })) return true;
    if (clickFirst(function (t) { return t.indexOf('Способность') >= 0; })) return true;
    if (clickFirst(function (t) { return t.indexOf('Пропустить') >= 0; })) return true;
    return false;
  }

  function snapshot(label) {
    var st = window.__game.state();
    if (!st) return;
    log('--- ' + label + ' (круг ' + st.round + ', ход ' + st.players[st.turn].name + ')');
    log('стол: ' + texts('#table-body tr').join(' || '));
    log('состояния: ' + texts('#buffs-body tr').join(' || '));
    log('действия: ' + texts('#actions button').join(' / '));
    log('подсказка: ' + document.getElementById('prompt').textContent);
    log('строка хода: ' + document.getElementById('turn-info').textContent);
    checkDirty(label);
  }

  setTimeout(function () {
    /* выбираем Григория */
    var chars = document.querySelectorAll('button.char');
    var found = false;
    for (var i = 0; i < chars.length; i++) {
      if (chars[i].textContent.indexOf('Григорий') >= 0) { chars[i].click(); found = true; break; }
    }
    note('Григорий выбран: ' + found);

    document.getElementById('start-button').click();
    note('драфт начался');

    var autoBox = document.getElementById('auto-bots');
    if (autoBox) autoBox.checked = true;

    var steps = 0;
    var timer = setInterval(function () {
      steps++;
      var st = window.__game && window.__game.state();
      if (!st) { clearInterval(timer); note('нет состояния'); flush(); return; }

      if (st.phase === 'pick') { draft(); return; }

      snapshot('шаг ' + steps);

      if (window.__gameOver || steps > 60) { clearInterval(timer); flush(); return; }

      act();
    }, 400);
  }, 700);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/playprobe.html', html, 'utf8');
console.log('страница проверки создана');
