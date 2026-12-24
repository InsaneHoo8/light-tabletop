import fs from 'node:fs';

const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const old = "{ id: 'taran', name: 'Энергетический таран', cost: 2, target: true, desc: 'наносит 2 урона сквозь щит и 4 урона по щиту; без щита наносит 2 урона', ops: [{ t: 'shieldBreaker', who: 'target', through: 2, toShield: 4, plain: 2 }] }";
const neu = "{ id: 'taran', name: 'Энергетический таран', cost: 2, target: true, desc: 'наносит 2 урона сквозь щит и 3 урона по щиту. Если у цели нет щита наносит ей 3 урона', ops: [{ t: 'shieldBreaker', who: 'target', through: 2, toShield: 3, plain: 3 }] }";
if (!c.includes(old)) throw new Error('не найден энергетический таран');
c = c.replace(old, neu);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: энергетический таран — 2 сквозь, 3 по щиту, 3 без щита');

const dp = 'game-lab/tools/desc-from-ops.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');
const oldRu = "return `пробивает щит на ${NUM(op.through)}, срезает ${NUM(op.toShield)} щита, а без щита наносит ${NUM(op.plain)} урона`;";
const newRu = "return `наносит ${NUM(op.through)} урона сквозь щит и ${NUM(op.toShield)} урона по щиту. Если у цели нет щита наносит ей ${NUM(op.plain)} урона`;";
if (!d.includes(oldRu)) throw new Error('не найдено RU описание shieldBreaker');
d = d.replace(oldRu, newRu);
fs.writeFileSync(dp, d, 'utf8');
console.log('RU генератор shieldBreaker обновлён');

const ep = 'game-lab/tools/en/desc-en.mjs';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
const oldEn = "return `pierces the shield for ${NUM(op.through)}, cuts ${NUM(op.toShield)} shield, and deals ${NUM(op.plain)} damage without a shield`;";
const newEn = "return `deals ${NUM(op.through)} damage through the shield and ${NUM(op.toShield)} damage to the shield. If the target has no shield, deals ${NUM(op.plain)} damage to it`;";
if (!e.includes(oldEn)) throw new Error('не найдено EN описание shieldBreaker');
e = e.replace(oldEn, newEn);
fs.writeFileSync(ep, e, 'utf8');
console.log('EN генератор shieldBreaker обновлён');
