import fs from 'node:fs';

const p = 'game-lab/web/picktest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  window.onerror = function (m) { errors.push(String(m)); };`;
const neu = `  window.addEventListener('error', function (ev) {
    errors.push((ev.message || 'без сообщения') + ' @ ' + (ev.filename || '?') + ':' + (ev.lineno || '?'));
  });`;

if (!s.includes(old)) throw new Error('не найден обработчик ошибок');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('тест ловит подробности ошибки');
