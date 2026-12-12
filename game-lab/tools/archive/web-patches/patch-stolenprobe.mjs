import fs from 'node:fs';

const p = 'game-lab/web/stolenprobe.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    waitMain(function () {
      var st = window.__game.state();`;

const neu = `    waitMain(function () {
      try {
      var st = window.__game.state();`;

if (!s.includes(old)) throw new Error('не найдено место');
s = s.replace(old, neu);

const oldEnd = `      done();
    });
  }, 700);`;

const newEnd = `      done();
      } catch (err) {
        add('ошибка: ' + err.message);
        done();
      }
    });
  }, 700);`;

if (!s.includes(oldEnd)) throw new Error('не найден конец');
s = s.replace(oldEnd, newEnd);
fs.writeFileSync(p, s, 'utf8');
console.log('тест ловит ошибку');
