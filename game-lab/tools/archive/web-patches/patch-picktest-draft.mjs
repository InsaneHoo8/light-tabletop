import fs from 'node:fs';

const p = 'game-lab/web/picktest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const startAt = s.indexOf("    try {\n      document.getElementById('start-button').click();");
const endAt = s.indexOf('  }, 700);');
if (startAt < 0 || endAt < 0) throw new Error('не найден сценарий теста');

const scenario = `    try {
      document.getElementById('start-button').click();
    } catch (err) {
      errors.push('старт: ' + err.message);
    }

    var gameEl = document.getElementById('game');
    steps.push('бой открыт: ' + !gameEl.hidden);
    steps.push('фаза после старта: ' + (window.__game && window.__game.state() ? window.__game.state().phase : 'нет'));

    /* собираем руку: жмём первую карту, пока не закончится сбор */
    var guard = 0;
    var picked = 0;
    while (window.__game.state().phase === 'pick' && guard++ < 40) {
      var buttons = document.querySelectorAll('#actions button');
      if (!buttons.length) break;
      buttons[0].click();
      picked++;
    }
    var st = window.__game.state();
    steps.push('взято карт: ' + picked + ', фаза: ' + st.phase);
    steps.push('карт в руке: ' + st.players[0].abilities.length + ' из ' + st.players[0].handLimit);
    steps.push('сохранение записано: ' + (localStorage.getItem('light-tabletop-save') ? 'да' : 'нет'));

    var actionButtons = document.querySelectorAll('#actions button');
    steps.push('кнопок боя: ' + actionButtons.length);
    steps.push('в первой кнопке: ' + (actionButtons[0] ? actionButtons[0].textContent.slice(0, 40) : 'нет'));
    steps.push('строка хода: ' + document.getElementById('turn-info').textContent.slice(0, 80));

    finish(steps.join(', '));
`;

s = s.slice(0, startAt) + scenario + s.slice(endAt);
fs.writeFileSync(p, s, 'utf8');
console.log('тест проверяет сбор руки и начало боя');
