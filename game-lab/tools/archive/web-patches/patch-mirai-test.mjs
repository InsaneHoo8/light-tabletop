import fs from 'node:fs';

const p = 'game-lab/web/mirai-test.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  function wait(pred, cb) {
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (pred()) { clearInterval(timer); cb(); return; }
      if (tries > 80) { clearInterval(timer); add('не дождались'); done(); }
    }, 100);
  }`;

const neu = `  function wait(pred, cb) {
    var tries = 0;
    var timer = setInterval(function () {
      tries++;

      /* заодно собираем руку, если идёт драфт */
      var st = window.__game && window.__game.state();
      if (st && st.phase === 'pick') {
        var b = document.querySelectorAll('#actions button');
        if (b.length) b[0].click();
      }

      if (pred()) { clearInterval(timer); cb(); return; }
      if (tries > 120) { clearInterval(timer); add('не дождались'); done(); }
    }, 100);
  }`;

if (!s.includes(old)) throw new Error('не найдена функция ожидания');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('тест собирает руку во время ожидания');
