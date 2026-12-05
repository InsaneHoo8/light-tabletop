import fs from 'node:fs';

const p = 'game-lab/web/picktest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "    steps.push('подпись не изменилась до выбора: ' + (toggle.textContent.indexOf('не выбран') >= 0));";
const neu = "    steps.push('подпись не изменилась до выбора: ' + (toggle.textContent === toggleStart));";

if (!s.includes(old)) throw new Error('не найдена проверка подписи');
s = s.replace(old, neu);

const anchor = "    var toggle = document.getElementById('char-toggle');";
const withStart = anchor + "\n    var toggleStart = toggle.textContent;";
if (!s.includes(withStart)) s = s.replace(anchor, withStart);

fs.writeFileSync(p, s, 'utf8');
console.log('тест сравнивает подпись с исходной');
