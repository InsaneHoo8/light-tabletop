import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    /* что отдать: если игрок не указал — первый подходящий артефакт */
    var giveIdx;
    if (picks.give !== undefined && picks.give !== null) {
      giveIdx = Number(picks.give);
      if (giveIdx < 0 || giveIdx >= p.hand.length) return { ok: false, text: 'Такого своего артефакта нет.' };
    } else {
      giveIdx = 0;
      for (var gi = 0; gi < p.hand.length; gi++) {
        if (gi !== giveIdx || gi === 0) { giveIdx = gi; break; }
      }
    }`;

const neu = `    /* что отдать: если игрок не указал — первая карта в руке */
    var giveIdx = 0;
    if (picks.give !== undefined && picks.give !== null) {
      giveIdx = Number(picks.give);
      if (giveIdx < 0 || giveIdx >= p.hand.length) return { ok: false, text: 'Такого своего артефакта нет.' };
    }`;

if (!s.includes(old)) throw new Error('не найден блок выбора своей карты');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('движок: выбор своей карты упрощён');
