import fs from 'node:fs';

const p = 'game-lab/web/index.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (!s.includes('id="my-character"')) {
  const old = '    <h3>Ваш ход</h3>';
  const neu = '    <p id="my-character" class="info"></p>\n\n    <h3>Ваш ход</h3>';
  if (!s.includes(old)) throw new Error('не найден заголовок хода');
  s = s.replace(old, neu);
  console.log('строка о персонаже добавлена');
}

const helpOld = '<li>S — состояние стола: ваши числа, соперники, рука.</li>';
const helpNew = '<li>S — состояние стола: ваши числа, соперники, рука. P — ваш персонаж и его пассивка.</li>';
if (s.includes(helpOld)) {
  s = s.replace(helpOld, helpNew);
  console.log('справка обновлена');
}

fs.writeFileSync(p, s, 'utf8');
