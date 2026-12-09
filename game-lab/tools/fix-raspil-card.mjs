import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'energy', who: 'self', n: 4 }, { t: 'mental', who: 'self', n: 2 }, { t: 'heal', who: 'self', n: 2 }] },";
const neu = "ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'energy', who: 'self', n: 4 }, { t: 'mental', who: 'self', n: 2 }, { t: 'heal', who: 'self', n: 2 }], chooseDiscard: true },";

if (!s.includes(old)) throw new Error('не найдены эффекты распила');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('карта: распил с выбором артефакта');
