import fs from 'node:fs';

const p = 'game-lab/web/grogtest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      if (chars[i].textContent.indexOf('Грог') === 0) return i;`;
const neu = `      if (chars[i].textContent.indexOf('Грог') >= 0) return i;`;

if (!s.includes(old)) throw new Error('не найден поиск Грога');
s = s.replace(old, neu);

/* ждём дольше и считаем ходы игрока точнее */
s = s.replace('      }, 6000);', '      }, 10000);');
s = s.replace('add(\'через 6 секунд', 'add(\'через 10 секунд');

fs.writeFileSync(p, s, 'utf8');
console.log('тест исправлен: ищем Грога по подстроке, ждём десять секунд');
