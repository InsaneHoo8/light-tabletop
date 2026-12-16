import fs from 'node:fs';

/* 1. Карта: убираем «не ниже одной единицы» из описания */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const oldCard = "desc: 'снижает любой получаемый урон на четыре на два хода, но не ниже одной единицы'";
const newCard = "desc: 'снижает любой получаемый урон на 4 на 2 хода'";
if (!c.includes(oldCard)) throw new Error('не найдено описание протокола');
c = c.replace(oldCard, newCard);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: протокол без «не ниже»');

/* 2. Английское описание: убираем «but never below one» */
const dp = 'game-lab/tools/en/desc-en.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');
const oldD = "return `reduces incoming damage by ${NUM(n)} for ${NUM(op.turns || 1)} turn, but never below one`;";
const newD = "return `reduces incoming damage by ${NUM(n)} for ${NUM(op.turns || 1)} turn`;";
if (!d.includes(oldD)) throw new Error('не найдено английское описание');
d = d.replace(oldD, newD);
fs.writeFileSync(dp, d, 'utf8');
console.log('desc-en: протокол без «never below one»');

/* 3. Русские правила */
const rp = 'game-lab/docs/Промты для нейронки/Правила и механики — всё.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');

const oldCap = 'У Хейла ёмкость десять: он может складывать две карты щита, и вторая прибавляется к первой. У Люси и Омниса ёмкость шесть, у остальных пять.';
const newCap = 'У Хейла ёмкость десять: он может складывать две карты щита, и вторая прибавляется к первой. У Люси ёмкость шесть, у остальных пять.';
if (r.includes(oldCap)) {
  r = r.replace(oldCap, newCap);
  console.log('правила: ёмкость щита');
}

const oldCalc = 'Сначала срабатывает реакция защищающегося. Потом урон принимает щит. Потом остаток вычитается из здоровья с учётом снижения урона. Смерть наступает при нуле здоровья: выбывший больше не ходит и не может быть целью.';
const newCalc = oldCalc + '\n\nЛюбое снижение получаемого урона действует не ниже 1 единицы: способности и карты, снижающие урон, уменьшают его максимум до 1, в ноль удар не уходит.';
if (!r.includes('не ниже 1 единицы')) {
  if (!r.includes(oldCalc)) throw new Error('не найден порядок расчёта в правилах');
  r = r.replace(oldCalc, newCalc);
  console.log('правила: минимум 1 урона');
}

fs.writeFileSync(rp, r, 'utf8');

/* 4. Английские правила */
const rep = 'game-lab/tools/en/rules-en.md';
let e = fs.readFileSync(rep, 'utf8').replace(/\r\n/g, '\n');

const oldCapEn = 'Heil has a capacity of ten: he can stack two shield cards, and the second is added to the first. Lyusya and Omnis have a capacity of six, everyone else five.';
const newCapEn = 'Heil has a capacity of ten: he can stack two shield cards, and the second is added to the first. Lyusya has a capacity of six, everyone else five.';
if (e.includes(oldCapEn)) {
  e = e.replace(oldCapEn, newCapEn);
  console.log('правила EN: ёмкость щита');
}

const oldCalcEn = 'First the defender\'s reaction triggers. Then the shield absorbs the damage. Then the remainder is subtracted from health, taking damage reduction into account. Death happens at zero health: the eliminated player no longer takes turns and cannot be targeted.';
if (!e.includes('below 1 point')) {
  if (!e.includes(oldCalcEn)) throw new Error('не найден порядок расчёта в английских правилах');
  e = e.replace(oldCalcEn, oldCalcEn + '\n\nAny damage reduction cannot lower a hit below 1 point: cards and abilities that reduce damage can cut it down to 1 at most, never to zero.');
  console.log('правила EN: минимум 1 урона');
}

fs.writeFileSync(rep, e, 'utf8');
