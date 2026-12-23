import fs from 'node:fs';

/* 1. Карта: один удар 3 с лечением на нанесённый урон */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const oldCard = "{ id: 'grabezh', name: 'Благородный грабеж', cost: 3, target: true, desc: 'три урона и кража до 3 здоровья, до 3 менталки и до 3 энергии — столько, сколько есть у цели', ops: [{ t: 'dmg', who: 'target', n: 3 }, { t: 'drainHp', who: 'target', n: 3 }, { t: 'stealMental', who: 'target', n: 3 }, { t: 'stealEnergy', who: 'target', n: 3 }] }";
const newCard = "{ id: 'grabezh', name: 'Благородный грабеж', cost: 3, target: true, desc: 'три урона и лечение на нанесённый урон, кража до 3 менталки и до 3 энергии — столько, сколько есть у цели', ops: [{ t: 'dmg', who: 'target', n: 3, leech: true }, { t: 'stealMental', who: 'target', n: 3 }, { t: 'stealEnergy', who: 'target', n: 3 }] }";
if (!c.includes(oldCard)) throw new Error('не найден благородный грабеж');
c = c.replace(oldCard, newCard);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: благородный грабеж — один удар с лечением');

/* 2. Сообщение лечения при leech */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
const oldEvent = `          if (op.leech && dealt > 0) {
            actor.hp = Math.min(actor.maxHp, actor.hp + dealt);
            events.push(actor.name + ' восстанавливает ' + dealt + '.');
          }`;
const newEvent = `          if (op.leech && dealt > 0) {
            actor.hp = Math.min(actor.maxHp, actor.hp + dealt);
            events.push(actor.name + ' восстанавливает ' + dealt + ' здоровья.');
          }`;
if (!e.includes(oldEvent)) throw new Error('не найден обработчик leech');
e = e.replace(oldEvent, newEvent);
fs.writeFileSync(ep, e, 'utf8');
console.log('движок: сообщение лечения при leech');

/* 3. Описание операции dmg с leech в генераторах */
const dp = 'game-lab/tools/desc-from-ops.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');
const oldRu = "return `наносит ${n === 1 ? 'один урон' : NUM(n) + ' урона'} выбранной цели`;";
const newRu = "return `наносит ${n === 1 ? 'один урон' : NUM(n) + ' урона'} выбранной цели` + (op.leech ? ', лечит на нанесённый урон' : '');";
if (!d.includes(oldRu)) throw new Error('не найдено RU описание dmg target');
d = d.replace(oldRu, newRu);
fs.writeFileSync(dp, d, 'utf8');
console.log('RU описание leech добавлено');

const enp = 'game-lab/tools/en/desc-en.mjs';
let en = fs.readFileSync(enp, 'utf8').replace(/\r\n/g, '\n');
const oldEn = "return `deals ${NUM(n)} damage to the chosen target`;";
const newEn = "return `deals ${NUM(n)} damage to the chosen target` + (op.leech ? ', heals for the damage dealt' : '');";
if (!en.includes(oldEn)) throw new Error('не найдено EN описание dmg target');
en = en.replace(oldEn, newEn);
fs.writeFileSync(enp, en, 'utf8');
console.log('EN описание leech добавлено');
