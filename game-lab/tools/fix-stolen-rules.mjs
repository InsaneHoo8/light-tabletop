import fs from 'node:fs';

const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');
const oldRu = "add('- **Кража.** Артефакты и способности переходят от цели к тому, кто применил карту. Применённая сворованная способность уходит в сброс своему прежнему владельцу, а не тому, кто её сыграл.');";
const newRu = "add('- **Кража.** Артефакты и способности переходят от цели к тому, кто применил карту. Применённая сворованная способность уходит в сброс своему прежнему владельцу, а не тому, кто её сыграл. Сворованные способности хранятся отдельно и не занимают лимит руки: родные способности можно добирать и возвращать по обычному лимиту, даже если в руке уже есть сворованные (до шести штук).');";
if (!g.includes(oldRu)) throw new Error('не найдено правило кражи RU');
g = g.replace(oldRu, newRu);
fs.writeFileSync(gp, g, 'utf8');
console.log('RU правило о краже дополнено');

const rp = 'game-lab/tools/en/rules-en.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');
const oldEn = '- **Theft.** Artifacts and abilities move from the target to the player who used the card. A stolen ability, once used, goes to the discard pile of its former owner, not of the player who used it.';
const newEn = '- **Theft.** Artifacts and abilities move from the target to the player who used the card. A stolen ability, once used, goes to the discard pile of its former owner, not of the player who used it. Stolen abilities are kept separately and do not count toward the hand limit: native abilities can still be drawn and restored up to the normal limit even while stolen ones are in hand (up to six).';
if (!r.includes(oldEn)) throw new Error('не найдено правило кражи EN');
r = r.replace(oldEn, newEn);
fs.writeFileSync(rp, r, 'utf8');
console.log('EN правило о краже дополнено');
