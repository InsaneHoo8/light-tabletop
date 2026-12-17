import fs from 'node:fs';

/* 1. Английский перевод нового отказа */
const ep = 'game-lab/i18n/en-engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
if (!e.includes('it would kill you')) {
  const anchor = `  rules: [`;
  e = e.replace(anchor, `  rules: [
    [/^Нельзя применить: это убьёт вас\\.$/, 'You cannot use this: it would kill you.'],`);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('перевод отказа добавлен');
}

/* 2. Русские правила */
const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');
const oldRu = `add('Любое снижение получаемого урона действует не ниже 1 единицы: способности и карты, снижающие урон, уменьшают его максимум до 1, в ноль удар не уходит.');`;
const newRu = oldRu + `
add('');
add('Карту, которая своим уроном убила бы самого игрока, применить нельзя. Если игрок всё же погибает, его оставшиеся действия и ход обнуляются: ход сразу переходит следующему живому.');`;
if (g.includes(oldRu) && !g.includes('это убьёт вас')) {
  g = g.replace(oldRu, newRu);
  fs.writeFileSync(gp, g, 'utf8');
  console.log('правила RU дополнены');
}

/* 3. Английские правила */
const rp = 'game-lab/tools/en/rules-en.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');
const oldEn = `Any damage reduction cannot lower a hit below 1 point: cards and abilities that reduce damage can cut it down to 1 at most, never to zero.`;
const newEn = oldEn + `

A card that would kill its user with its own damage cannot be used. If a player dies anyway, all remaining actions and their turn are cancelled: the turn passes immediately to the next living player.`;
if (r.includes(oldEn) && !r.includes('would kill its user')) {
  r = r.replace(oldEn, newEn);
  fs.writeFileSync(rp, r, 'utf8');
  console.log('правила EN дополнены');
}
