import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = "{ id: 'dymovaya', name: 'Дымовая шашка', cost: 2, desc: 'снимает пропуск хода и запреты; до вашего следующего хода Жюльена нельзя достать обычной атакой и способностями, артефакты по нему работают', ops: [{ t: 'purge', all: true }, { t: 'smoke' }] },";
const neu = "{ id: 'dymovaya', name: 'Дымовая шашка', cost: 2, freeAction: true, desc: 'не расходует действие; снимает пропуск хода и запреты; до вашего следующего хода Жюльена нельзя достать обычной атакой и способностями, артефакты по нему работают', ops: [{ t: 'purge', all: true }, { t: 'smoke' }] },";
if (!s.includes(old)) throw new Error('не найдена дымовая шашка');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('дымовая шашка: не тратит действие');
