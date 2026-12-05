import fs from 'node:fs';

const p = 'game-lab/web/picktest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    var actionButtons = document.querySelectorAll('#actions button');
    steps.push('кнопок боя: ' + actionButtons.length);
    steps.push('в первой кнопке: ' + (actionButtons[0] ? actionButtons[0].textContent.slice(0, 40) : 'нет'));
    steps.push('строка хода: ' + document.getElementById('turn-info').textContent.slice(0, 80));

    finish(steps.join(', '));`;

const neu = `    setTimeout(function () {
      var actionButtons = document.querySelectorAll('#actions button');
      steps.push('кнопок боя: ' + actionButtons.length);
      steps.push('в первой кнопке: ' + (actionButtons[0] ? actionButtons[0].textContent.slice(0, 45) : 'нет'));
      steps.push('строка хода: ' + document.getElementById('turn-info').textContent.slice(0, 90));
      finish(steps.join(', '));
    }, 900);`;

if (!s.includes(old)) throw new Error('не найден блок кнопок боя');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('тест ждёт отрисовки боя');
