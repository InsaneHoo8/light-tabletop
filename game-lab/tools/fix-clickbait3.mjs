import fs from 'node:fs';

/* 1. Напоминание в начале хода обязанному */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const anchor = `  if (cur.skipNext > 0) {`;

const reminder = `  if (cur.forceAttack !== null && cur.forceAttack !== undefined) {
    events.push(cur.name + ' обязан атаковать ' +
      (cur.forceAttack >= 0 ? s.players[cur.forceAttack].name : 'соседа') +
      (cur.forceNot !== null && cur.forceNot !== undefined ? ', но не ' + s.players[cur.forceNot].name : '') + '.');
  }

  if (cur.skipNext > 0) {`;

if (!e.includes('обязан атаковать')) {
  if (!e.includes(anchor)) throw new Error('не найдено место для напоминания');
  e = e.replace(anchor, reminder);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('движок: напоминание об обязанности в начале хода');
} else {
  console.log('напоминание уже есть');
}

/* 2. Описание карты */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

const oldDesc = "desc: 'ваш сосед обязан на своём ходу ударить второго вашего соседа, но не вас'";
const newDesc = "desc: 'выбранный сосед обязан на своём ходу атаковать любого соседа, но не вас'";

if (c.includes(oldDesc)) {
  c = c.replace(oldDesc, newDesc);
  fs.writeFileSync(cp, c, 'utf8');
  console.log('карта: описание кликбейта обновлено');
} else {
  console.log('описание не найдено');
}
