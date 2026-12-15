import fs from 'node:fs';

/* 1. Русская пассивка Мирай */
let c = fs.readFileSync('game-lab/arena/cards.js', 'utf8').replace(/\r\n/g, '\n');
const oldRu = "Раз за ход меняется одним артефактом с любым игроком, не тратя действие. Сначала забирает артефакты киберпанка.";
const newRu = "Раз за ход меняется одним артефактом с любым игроком, не тратя действие.";
if (c.includes(oldRu)) {
  c = c.replace(oldRu, newRu);
  fs.writeFileSync('game-lab/arena/cards.js', c, 'utf8');
  console.log('ok: русская пассивка');
} else {
  console.log('русская пассивка: шаблон не найден');
}

/* 2. Английская пассивка */
let e = fs.readFileSync('game-lab/i18n/en-cards.js', 'utf8').replace(/\r\n/g, '\n');
const oldEn = 'Once per turn, exchanges one artifact with any player without spending an action. Takes cyberpunk artifacts first.';
const newEn = 'Once per turn, exchanges one artifact with any player without spending an action.';
if (e.includes(oldEn)) {
  e = e.replace(oldEn, newEn);
  fs.writeFileSync('game-lab/i18n/en-cards.js', e, 'utf8');
  console.log('ok: английская пассивка');
} else {
  console.log('английская пассивка: шаблон не найден');
}
