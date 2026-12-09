import fs from 'node:fs';

/* 1. кнопка выхода в разметке */
const ip = 'game-lab/web/index.html';
let h = fs.readFileSync(ip, 'utf8').replace(/\r\n/g, '\n');

if (!h.includes('id="exit-button"')) {
  const anchor = '    <p id="status-line"';
  if (!h.includes(anchor)) throw new Error('не найдена строка состояния');

  const block = `    <p>
      <button type="button" id="exit-button">В главное меню</button>
    </p>

`;
  h = h.replace(anchor, block + anchor);
  fs.writeFileSync(ip, h, 'utf8');
  console.log('страница: кнопка выхода добавлена');
}

/* 2. обработчик кнопки */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

const oldBind = `  el.startButton.addEventListener('click', startGame);`;
if (!a.includes('exit-button')) {
  if (!a.includes(oldBind)) throw new Error('не найдена привязка старта');

  const neuBind = oldBind + `

  var exitButton = document.getElementById('exit-button');
  if (exitButton) exitButton.addEventListener('click', exitToMenu);`;

  a = a.replace(oldBind, neuBind);
  fs.writeFileSync(ap, a, 'utf8');
  console.log('скрипт: обработчик кнопки выхода');
}

/* 3. стиль кнопки «Назад» */
const cp = 'game-lab/web/style.css';
let css = fs.readFileSync(cp, 'utf8');

if (!css.includes('button.back')) {
  css += `

/* кнопка возврата в панели выбора */
button.back {
  color: #c9d6e2;
  border-style: dashed;
}
`;
  fs.writeFileSync(cp, css, 'utf8');
  console.log('стили: кнопка «Назад»');
}
