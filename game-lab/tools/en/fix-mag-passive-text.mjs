import fs from 'node:fs';

/* русская пассивка Мага */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

const oldRu = "passive: 'Обмен артефакта даёт и энергию, и способность, причём карту маг выбирает сам.'";
const newRu = "passive: 'Обмен артефакта даёт и энергию, и способность по обычным правилам.'";

if (c.includes(oldRu)) {
  c = c.replace(oldRu, newRu);
  fs.writeFileSync(cp, c, 'utf8');
  console.log('русская пассивка обновлена');
} else {
  console.log('русская строка не найдена');
}

/* английская пассивка Мага */
const ep = 'game-lab/i18n/en-cards.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const magIndex = e.indexOf('  mag: {');
if (magIndex < 0) throw new Error('не найден Маг в английском словаре');

const endIndex = e.indexOf('  },', magIndex);
let block = e.slice(magIndex, endIndex);

block = block.replace(/passive: '[^']*'/, "passive: 'Exchanging an artifact gives both energy and an ability under the usual rules.'");

e = e.slice(0, magIndex) + block + e.slice(endIndex);
fs.writeFileSync(ep, e, 'utf8');
console.log('английская пассивка обновлена');
