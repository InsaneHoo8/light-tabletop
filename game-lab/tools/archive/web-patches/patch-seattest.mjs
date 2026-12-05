import fs from 'node:fs';

const p = 'game-lab/web/seattest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const startAt = s.indexOf('  function oneGame() {');
const endAt = s.indexOf('  }, 700);');
if (startAt < 0 || endAt < 0) throw new Error('не найден сценарий');

const scenario = `  function oneGame(done) {
    document.getElementById('start-button').click();

    var waited = 0;
    var timer = setInterval(function () {
      waited += 100;
      var st = window.__game.state();
      var buttons = document.querySelectorAll('#actions button');
      if (st.phase === 'pick' && buttons.length) { buttons[0].click(); return; }
      if (st.phase === 'main' || waited > 4000) {
        clearInterval(timer);
        seats[window.__game.seat()]++;
        rounds++;
        if (st.phase !== 'main') problems.push('фаза не бой: ' + st.phase);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', bubbles: true }));
        setTimeout(done, 200);
      }
    }, 100);
  }

  setTimeout(function () {
    var left = 8;
    function next() {
      left--;
      if (left < 0) { finish(); return; }
      oneGame(next);
    }
    next();
`;

s = s.slice(0, startAt) + scenario + s.slice(endAt);
fs.writeFileSync(p, s, 'utf8');
console.log('тест стал пошаговым');
