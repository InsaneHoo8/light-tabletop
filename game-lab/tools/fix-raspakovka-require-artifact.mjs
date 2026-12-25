import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = "{ id: 'raspakovka', name: 'Распаковка на стриме', cost: 1, freeAction: true, desc: 'не расходует действие; сбрасывает артефакт и берёт два новых из колоды', ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'drawArtifact', n: 2 }] }";
const neu = "{ id: 'raspakovka', name: 'Распаковка на стриме', cost: 1, freeAction: true, requireArtifacts: 1, desc: 'не расходует действие; сбрасывает артефакт и берёт два новых из колоды; нужен артефакт в руке', ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'drawArtifact', n: 2 }] }";
if (!s.includes(old)) throw new Error('не найдена распаковка на стриме');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('Распаковка на стриме: требуется артефакт в руке');
