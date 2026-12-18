import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = "{ id: 'zakuska', name: 'Закуска', cost: 1, needArtifacts: 2, chooseDiscard: true, chooseDiscardCount: 2, desc: 'выберите и сбросьте 2 артефакта: лечит 5 здоровья и 2 менталки', ops: [{ t: 'discardArtifact', who: 'self', n: 2 }, { t: 'heal', who: 'self', n: 5 }, { t: 'mental', who: 'self', n: 2 }] },";
const neu = "{ id: 'zakuska', name: 'Закуска', cost: 1, needArtifacts: 2, chooseDiscard: true, chooseDiscardCount: 2, freeAction: true, desc: 'не расходует действие; выберите и сбросьте 2 артефакта: лечит 5 здоровья и 2 менталки', ops: [{ t: 'discardArtifact', who: 'self', n: 2 }, { t: 'heal', who: 'self', n: 5 }, { t: 'mental', who: 'self', n: 2 }] },";
if (!s.includes(old)) throw new Error('не найдена закуска');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('закуска: не тратит действие');
