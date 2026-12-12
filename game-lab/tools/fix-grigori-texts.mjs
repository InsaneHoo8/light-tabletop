import fs from 'node:fs';

let n = 0;
function edit(file, old, neu, label) {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  fs.writeFileSync(file, s.replace(old, neu), 'utf8');
  n++;
  console.log('ok: ' + label);
}

/* 1. Пассивка Григория в данных */
let cards = fs.readFileSync('game-lab/arena/cards.js', 'utf8').replace(/\r\n/g, '\n');
const oldPassive = cards.match(/passive: 'С одним артефактом в руке[^']*'/);
if (!oldPassive) throw new Error('не найдена пассивка Григория в данных');

cards = cards.replace(oldPassive[0],
  "passive: 'С тремя артефактами в руке прибавляет единицу к урону обычной атаки, с четырьмя усиливает лечение на единицу.'");
fs.writeFileSync('game-lab/arena/cards.js', cards, 'utf8');
console.log('ok: русская пассивка Григория');
n++;

/* 2. Английская пассивка */
let en = fs.readFileSync('game-lab/i18n/en-cards.js', 'utf8').replace(/\r\n/g, '\n');
const enOld = en.match(/passive: 'With one artifact in hand[^']*'/);
if (!enOld) throw new Error('не найдена английская пассивка Григория');

en = en.replace(enOld[0],
  "passive: 'With three artifacts in hand he adds one point to basic attack damage, with four he increases healing by one.'");
fs.writeFileSync('game-lab/i18n/en-cards.js', en, 'utf8');
console.log('ok: английская пассивка Григория');
n++;

/* 3. Правила: старт без артефактов */
edit('game-lab/tools/gen-rules-doc.mjs',
  "add('После сбора руки каждому игроку выдают по одному артефакту из колоды.');",
  "add('В начале боя артефактов ни у кого нет: первый берётся уже своим действием.');",
  'правила: старт без артефактов');

edit('game-lab/tools/en/rules-en.md',
  'After the hands are built, every player is dealt one artifact from the deck.',
  'Nobody starts with artifacts: the first one is taken during play.',
  'английские правила: старт без артефактов');

console.log('правок: ' + n);
