import fs from 'node:fs';

const p = 'game-lab/web/picktest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "    steps.push('список скрыт: ' + list.hidden);";
const neu = [
  "    var listStyle = getComputedStyle(list);",
  "    steps.push('список скрыт: ' + (list.hidden && listStyle.display === 'none'));",
  "    steps.push('высота списка: ' + Math.round(list.getBoundingClientRect().height));"
].join('\n');

if (!s.includes(old)) throw new Error('не найдена строка проверки скрытия');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('тест проверяет видимость списка');
