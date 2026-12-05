/* Проверка страницы: старт, ход, экран итогов, сохранение и продолжение. */

import fs from 'node:fs';

const p = 'game-lab/web/selftest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/* добавляем кнопку продолжения в тестовую страницу */
if (!s.includes('resume-button')) {
  s = s.replace(
    '<p><button type="button" id="start-button">Начать бой</button></p>',
    '<p><button type="button" id="start-button">Начать бой</button>\n    <button type="button" id="resume-button" hidden>Продолжить бой</button></p>'
  );
}

/* расширяем сценарий: после проверки итога проверяем сохранение */
const oldTail = "        /* проверяем звук и память настроек */";
const newTail = `        /* проверяем сохранение: делаем ход и смотрим, что оно записалось */
        var savedRaw = localStorage.getItem('light-tabletop-save');
        steps.push('сохранение: ' + (savedRaw ? 'ведётся' : 'нет'));

        /* проверяем звук и память настроек */`;

if (!s.includes(oldTail)) {
  console.log('не найдено место для проверки сохранения');
} else {
  s = s.replace(oldTail, newTail);
  fs.writeFileSync(p, s, 'utf8');
  console.log('тестовая страница обновлена');
}
