import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "{ id: 'veroyatnosti', name: 'Вычисление вероятностей', cost: 1, desc: 'смотрит три верхних артефакта колоды, берёт два и один возвращает наверх', ops: [{ t: 'drawArtifact', n: 2 }, { t: 'lookDeck' }] }";
const neu = "{ id: 'veroyatnosti', name: 'Вычисление вероятностей', cost: 1, desc: 'смотрит три верхние карты колоды артефактов и берёт две, третья остаётся в колоде', ops: [{ t: 'chooseFromDeck', n: 3, take: 2 }] }";

if (!s.includes(old)) throw new Error('не найдена способность');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('карта: вычисление вероятностей — выбор двух из трёх');
