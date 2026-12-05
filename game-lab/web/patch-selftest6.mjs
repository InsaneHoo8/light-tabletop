/* Проверка стрелок и выбора с клавиатуры в браузере. */

import fs from 'node:fs';

const p = 'game-lab/web/selftest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const marker = "        var text = document.getElementById('status-line').textContent;";
const extra = `        /* проверяем, что стрелки переставляют фокус по кнопкам действий */
        document.querySelector('#actions button').focus();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
        var focusedText = document.activeElement ? document.activeElement.textContent : '';
        steps.push('стрелка перевела фокус: ' + (focusedText.indexOf('2.') === 0 ? 'да' : 'нет (' + focusedText.slice(0, 20) + ')'));

        var text = document.getElementById('status-line').textContent;`;

if (s.includes('стрелка перевела фокус')) {
  console.log('уже есть');
} else if (s.includes(marker)) {
  s = s.replace(marker, extra);
  fs.writeFileSync(p, s, 'utf8');
  console.log('тест стрелок добавлен');
} else {
  console.log('не найдено место');
}
