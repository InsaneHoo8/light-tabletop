import fs from 'node:fs';

/* 1. Движок: скидка Омниса — одна менталка */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const old = "    if (p.charId === 'omnis' && payMental > 0) payMental = Math.max(0, payMental - 2);";
const neu = "    if (p.charId === 'omnis' && payMental > 0) payMental = Math.max(0, payMental - 1);";

if (!e.includes(old)) throw new Error('не найдена скидка Омниса');
e = e.replace(old, neu);
fs.writeFileSync(ep, e, 'utf8');
console.log('движок: скидка Омниса одна менталка');

/* 2. Текст пассивки */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

const at = c.indexOf("id: 'omnis'");
if (at < 0) throw new Error('нет Омниса');
const end = c.indexOf('abilities: [', at);
let block = c.slice(at, end);
const passiveOld = block.match(/passive: '[^']*'/);
if (!passiveOld) throw new Error('нет пассивки');
block = block.replace(/passive: '[^']*'/, "passive: 'Артефакты чужих миров стоят на одну менталку меньше.'");
c = c.slice(0, at) + block + c.slice(end);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: текст пассивки обновлён');
