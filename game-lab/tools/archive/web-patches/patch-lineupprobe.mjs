import fs from 'node:fs';

const p = 'game-lab/web/lineupprobe.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const start = s.indexOf('  function startOnce(k) {');
const end = s.indexOf('  function finish() {');
if (start < 0 || end < 0) throw new Error('не найдены функции проверки');

const neu = `  function startOnce(k) {
    var buttons = document.querySelectorAll('button.char');
    if (buttons.length) buttons[0].click();
    document.getElementById('start-button').click();

    setTimeout(function () {
      var st = window.__game && window.__game.state();
      if (!st) { finish(); return; }
      st.players.forEach(function (p) { counts[p.name] = (counts[p.name] || 0) + 1; });

      var exit = document.getElementById('exit-button');
      if (exit) exit.click();

      setTimeout(function () {
        if (k + 1 < runs) startOnce(k + 1);
        else finish();
      }, 150);
    }, 250);
  }

`;

s = s.slice(0, start) + neu + s.slice(end);
fs.writeFileSync(p, s, 'utf8');
console.log('проверка упрощена');
