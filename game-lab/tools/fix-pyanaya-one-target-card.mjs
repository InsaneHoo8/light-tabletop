import fs from 'node:fs';

const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const oldCard = "{ id: 'pyanaya', name: 'Пьяная траектория', cost: 2, reaction: true, manual: true, target: true, reflectLast: true, freeAction: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает, чей последний урон вернуть, восстанавливает столько же здоровья и направляет этот урон двум другим игрокам, кроме автора', ops: [{ t: 'reflectLast' }] }";
const newCard = "{ id: 'pyanaya', name: 'Пьяная траектория', cost: 2, reaction: true, manual: true, target: true, reflectLast: true, freeAction: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает, чей последний урон вернуть, восстанавливает столько же здоровья и направляет этот урон в выбранную цель, кроме автора урона', ops: [{ t: 'reflectLast' }] }";
if (!c.includes(oldCard)) throw new Error('не найдено описание пьяной траектории');
c = c.replace(oldCard, newCard);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: пьяная траектория — одна цель');

const ep = 'game-lab/i18n/en-cards.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
const oldEn = "    pyanaya: 'when taking lethal damage, cancels it; on your turn you can use it manually: choose whose last damage to you is returned — restore that much health and direct the same damage to two other players except the author.',";
const newEn = "    pyanaya: 'when taking lethal damage, cancels it; on your turn you can use it manually: choose whose last damage to you is returned — restore that much health and direct the same damage to a chosen target other than the author.',";
if (!e.includes(oldEn)) throw new Error('не найдено английское описание пьяной траектории');
e = e.replace(oldEn, newEn);
fs.writeFileSync(ep, e, 'utf8');
console.log('английское описание обновлено');
