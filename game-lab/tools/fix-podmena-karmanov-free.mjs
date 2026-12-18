import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "{ id: 'podmena', name: 'Подмена карманов', cost: 1, target: true, requireArtifacts: 1, chooseDiscard: true, desc: 'сбрасывает выбранный свой артефакт и крадёт 2 артефакта у выбранной цели', ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'stealArtifact', who: 'target', n: 2 }] },";
const neu = "{ id: 'podmena', name: 'Подмена карманов', cost: 1, target: true, requireArtifacts: 1, chooseDiscard: true, freeAction: true, desc: 'не расходует действие; сбрасывает выбранный свой артефакт и крадёт 2 артефакта у выбранной цели', ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'stealArtifact', who: 'target', n: 2 }] },";

if (!s.includes(old)) throw new Error('не найдена подмена карманов');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('подмена карманов: не тратит действие');
