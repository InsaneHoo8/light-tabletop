import fs from 'node:fs';

const p = 'game-lab/web/picktest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    steps.push('бой открыт: ' + !document.getElementById('game').hidden);`;
const neu = `    var gameEl = document.getElementById('game');
    var st = window.__game && window.__game.state();
    steps.push('бой открыт: ' + !gameEl.hidden);
    steps.push('фаза: ' + (st ? st.phase : 'нет состояния'));
    steps.push('кнопок в панели: ' + document.querySelectorAll('#actions button').length);`;

if (!s.includes(old)) throw new Error('не найдена проверка боя');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('тест показывает фазу и кнопки');
