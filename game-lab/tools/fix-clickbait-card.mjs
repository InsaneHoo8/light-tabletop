import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "ops: [{ t: 'attackNeighbor' }]";
const neu = "ops: [{ t: 'attackNeighbor', who: 'target' }]";

if (!s.includes(old)) throw new Error('не найдены эффекты кликбейта');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('карта: кликбейт применяется к выбранной цели');
