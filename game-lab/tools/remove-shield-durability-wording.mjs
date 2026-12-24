import fs from 'node:fs';

/* 1. Ручные описания карт */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!c.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  c = c.replace(old, neu);
  n++;
  console.log('ok карта: ' + label);
}
rep("desc: 'пять единиц щита, держится до разрушения'", "desc: 'пять единиц щита'", 'Титановое покрытие');
rep("desc: 'семь единиц щита до разрушения'", "desc: 'семь единиц щита'", 'Перенаправление щитов');
rep("'пять единиц щита до разрушения', [{ t: 'shield', n: 5, forever: true }]", "'пять единиц щита', [{ t: 'shield', n: 5, forever: true }]", 'Щит Древних');
fs.writeFileSync(cp, c, 'utf8');
console.log('правок карт: ' + n);

/* 2. Генератор описаний из операций */
const dp = 'game-lab/tools/desc-from-ops.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');
let dn = 0;
function drep(old, neu, label) {
  if (!d.includes(old)) throw new Error('НЕ НАЙДЕНО (RU генератор): ' + label);
  d = d.replace(old, neu);
  dn++;
  console.log('ok RU: ' + label);
}
drep("return 'даёт ' + NUM(n) + ' щита до разрушения; пока щит держится, направленная атака по вам наносит атакующему ' + NUM(op.retal) + ' урона (аое-урон не действует)';",
  "return 'даёт ' + NUM(n) + ' щита; пока щит держится, направленная атака по вам наносит атакующему ' + NUM(op.retal) + ' урона (аое-урон не действует)';",
  'Хмельной барьер');
drep("return `даёт ${NUM(n)} щита до разрушения`;", "return `даёт ${NUM(n)} щита`;", 'обычный щит');
fs.writeFileSync(dp, d, 'utf8');

/* 3. EN-генератор */
const ep = 'game-lab/tools/en/desc-en.mjs';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let en = 0;
function erep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (EN генератор): ' + label);
  e = e.replace(old, neu);
  en++;
  console.log('ok EN: ' + label);
}
erep("return 'gives ' + NUM(n) + ' shield until broken; while it holds, a directed attack against you deals ' + NUM(op.retal) + ' damage to the attacker (area damage does not trigger it)';",
  "return 'gives ' + NUM(n) + ' shield; while it holds, a directed attack against you deals ' + NUM(op.retal) + ' damage to the attacker (area damage does not trigger it)';",
  'Drunken Barrier');
erep("return `gives ${NUM(n)} shield until broken`;", "return `gives ${NUM(n)} shield`;", 'обычный щит');
fs.writeFileSync(ep, e, 'utf8');
console.log('правок RU: ' + dn + ', EN: ' + en);
