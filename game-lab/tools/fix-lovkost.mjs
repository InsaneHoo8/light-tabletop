import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "{ id: 'lovkost', name: 'Ловкость рук', cost: 1, target: true, freeAction: true, desc: 'не расходует действие; забирает случайный артефакт у цели', ops: [{ t: 'stealArtifact', who: 'target', n: 1 }] },";
const neu = "{ id: 'lovkost', name: 'Ловкость рук', cost: 2, freeAction: true, desc: 'не расходует действие; крадёт по 1 случайному артефакту у каждого игрока', ops: [{ t: 'stealArtifact', who: 'others', n: 1 }] },";

if (!s.includes(old)) throw new Error('не найдена ловкость рук');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('ловкость рук: 2 энергии, кража у всех');
