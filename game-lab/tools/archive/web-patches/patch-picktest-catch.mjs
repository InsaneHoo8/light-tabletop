import fs from 'node:fs';

const p = 'game-lab/web/picktest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    document.getElementById('start-button').click();`;
const neu = `    try {
      document.getElementById('start-button').click();
    } catch (err) {
      errors.push('старт: ' + err.message + ' | ' + (err.stack || '').split('\\n').slice(0, 3).join(' / '));
    }`;

if (!s.includes(old)) throw new Error('не найдено нажатие старта');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('тест перехватывает исключение старта');
