import fs from 'node:fs';

const dp = 'game-lab/tools/desc-from-ops.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function drep(old, neu, label) {
  if (!d.includes(old)) throw new Error('НЕ НАЙДЕНО (RU desc): ' + label);
  d = d.replace(old, neu);
  n++;
  console.log('ok RU: ' + label);
}
drep("if (w === 'self') return `при этом получает ${n === 1 ? 'один урон' : NUM(n) + ' урона'}`;",
  "if (w === 'self') return `наносит ${NUM(n)} урона себе`;",
  'самоурон');
drep("return `цель сбрасывает способность и артефакт, а если их нет — получает ${NUM(n)} урона`;",
  "return `цель сбрасывает способность и артефакт, а если их нет — наносит ${NUM(n)} урона`;",
  'бюрократический ад');
drep("return `цель обязана ударить вас и получает ${NUM(n)} урона`;",
  "return `цель обязана ударить вас; во время удара вы наносите ей ${NUM(n)} урона`;",
  'обидчивый рёв');
fs.writeFileSync(dp, d, 'utf8');
console.log('правок RU описаний: ' + n);

const ep = 'game-lab/tools/en/desc-en.mjs';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let en = 0;
function erep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (EN desc): ' + label);
  e = e.replace(old, neu);
  en++;
  console.log('ok EN: ' + label);
}
erep("if (w === 'self') return `takes ${NUM(n)} damage itself`;",
  "if (w === 'self') return `deals ${NUM(n)} damage to itself`;",
  'self damage');
fs.writeFileSync(ep, e, 'utf8');
console.log('правок EN описаний: ' + en);
