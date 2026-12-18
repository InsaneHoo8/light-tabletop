import fs from 'node:fs';

/* 1. Автосрабатывание Фазового сдвига только на смертельный урон */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
const oldCheck = "    if ((ab.id === 'parirovanie' || ab.id === 'pyanaya') && !wouldBeLethal(v, amount, opts)) continue;";
const newCheck = "    if ((ab.id === 'parirovanie' || ab.id === 'pyanaya' || ab.id === 'fazovyi') && !wouldBeLethal(v, amount, opts)) continue;";
if (!e.includes(oldCheck)) throw new Error('не найдена проверка смертельного урона реакций');
e = e.replace(oldCheck, newCheck);
fs.writeFileSync(ep, e, 'utf8');
console.log('фазовый сдвиг: реакция только на смертельный урон');

/* 2. Описание карты */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const oldDesc = "desc: 'не расходует действие; при получении урона срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, и отменяет его последний урон: восстанавливает здоровье и щит, потраченные этим уроном (и карту щита, если щит был разрушен)'";
const newDesc = "desc: 'не расходует действие; при смертельном уроне срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, и отменяет его последний урон: восстанавливает здоровье и щит, потраченные этим уроном (и карту щита, если щит был разрушен)'";
if (!c.includes(oldDesc)) throw new Error('не найдено описание фазового сдвига');
c = c.replace(oldDesc, newDesc);
fs.writeFileSync(cp, c, 'utf8');
console.log('описание карты обновлено');

/* 3. Английское описание */
const enp = 'game-lab/i18n/en-cards.js';
let en = fs.readFileSync(enp, 'utf8').replace(/\r\n/g, '\n');
const oldEn = "fazovyi: 'when taking damage, cancels it; on your turn you can use it manually: choose a player who damaged you and cancel their last hit, restoring the health and shield it took (and the shield card if the shield was broken).'";
const newEn = "fazovyi: 'when taking lethal damage, cancels it; on your turn you can use it manually: choose a player who damaged you and cancel their last hit, restoring the health and shield it took (and the shield card if the shield was broken).'";
if (!en.includes(oldEn)) throw new Error('не найдено EN описание фазового сдвига');
en = en.replace(oldEn, newEn);
fs.writeFileSync(enp, en, 'utf8');
console.log('EN описание обновлено');
