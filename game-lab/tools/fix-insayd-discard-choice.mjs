import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "{ id: 'insayd', name: 'Инсайдерская сделка', cost: 1, freeAction: true, desc: 'не расходует действие; сбрасывает свой артефакт и берёт две способности на выбор из свежего пула, нового и старого сброса'";
const neu = "{ id: 'insayd', name: 'Инсайдерская сделка', cost: 1, freeAction: true, chooseDiscard: true, desc: 'не расходует действие; выберите артефакт для сброса и возьмите две способности на выбор из свежего пула, нового и старого сброса'";

if (!s.includes(old)) throw new Error('не найдена инсайдерская сделка');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('инсайдерская сделка: выбор артефакта для сброса');
