import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = "{ id: 'proryv', name: 'Научный прорыв', cost: 0, desc: 'три щита, две энергии, две менталки и дополнительное действие', ops: [{ t: 'shield', n: 3 }, { t: 'energy', who: 'self', n: 2 }, { t: 'mental', who: 'self', n: 2 }, { t: 'extraAction', n: 1 }] }";
const neu = "{ id: 'proryv', name: 'Научный прорыв', cost: 0, freeAction: true, desc: 'не расходует действие; три щита, две энергии, две менталки', ops: [{ t: 'shield', n: 3 }, { t: 'energy', who: 'self', n: 2 }, { t: 'mental', who: 'self', n: 2 }] }";
if (!s.includes(old)) throw new Error('не найден научный прорыв');
s = s.replace(old, neu);
const oldShort = '"Научный прорыв": "3 щита, 2 энергии, 2 менталки и дополнительное действие"';
const newShort = '"Научный прорыв": "не тратит действие; 3 щита, 2 энергии, 2 менталки"';
if (!s.includes(oldShort)) throw new Error('не найдено краткое описание научного прорыва');
s = s.replace(oldShort, newShort);
fs.writeFileSync(p, s, 'utf8');
console.log('Научный прорыв: без доп. действия, но не тратит действие');
