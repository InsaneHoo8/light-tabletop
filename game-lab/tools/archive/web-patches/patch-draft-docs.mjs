import fs from 'node:fs';

/* 1. Справка на странице: как собирается рука */
const ip = 'game-lab/web/index.html';
let h = fs.readFileSync(ip, 'utf8').replace(/\r\n/g, '\n');

const oldList = '    <ul>\n      <li>Цифры 1–6 — действия.';
const newList = `    <ul>
      <li>В начале боя вы собираете руку: из восьми карт своего пула берёте столько, сколько позволяет лимит. Цифра берёт карту, стрелки листают, Enter подтверждает.</li>
      <li>Цифры 1–6 — действия.`;

if (h.includes(oldList)) {
  h = h.replace(oldList, newList);
  fs.writeFileSync(ip, h, 'utf8');
  console.log('справка: добавлен сбор руки');
} else {
  console.log('справка: место не найдено');
}

/* 2. README: описание драфта и таблицы */
const rp = 'README.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');

const anchor = '**Как играть.** Выберите персонажа стрелками и нажмите «Начать бой». Против вас трое ботов.';
const neu = '**Как играть.** Выберите персонажа и нажмите «Начать бой». Против вас трое ботов.\n\nПеред боем вы собираете руку: из восьми карт своего пула берёте столько, сколько позволяет лимит руки. Это и есть главный выбор партии — какие способности взять с собой.';

if (r.includes(anchor)) {
  r = r.replace(anchor, neu);
  fs.writeFileSync(rp, r, 'utf8');
  console.log('README: добавлен сбор руки');
} else {
  console.log('README: строка не найдена');
}
