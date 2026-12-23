import fs from 'node:fs';

const hp = 'game-lab/web/index.html';
let h = fs.readFileSync(hp, 'utf8').replace(/\r\n/g, '\n');
const old = '<fieldset class="opts player-count">\n      <legend>Игроков за столом</legend>';
const neu = '<fieldset class="opts player-count" tabindex="0">\n      <legend>Выбор игроков за столом</legend>';
if (!h.includes(old)) throw new Error('не найден блок выбора игроков');
h = h.replace(old, neu);
fs.writeFileSync(hp, h, 'utf8');
console.log('заголовок и tabindex блока игроков обновлены');

const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
if (!u.includes("'Выбор игроков за столом'")) {
  const lb = u.lastIndexOf('};');
  let head = u.slice(0, lb);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + "  'Выбор игроков за столом': 'Player selection at the table',\n" + u.slice(lb);
  fs.writeFileSync(up, u, 'utf8');
  console.log('EN перевод добавлен');
}
