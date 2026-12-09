import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const oldBlock = `    var cyberIdx = -1;
    for (var ci = 0; ci < tp.hand.length; ci++) {
      if (artifactById(tp.hand[ci]).world === 'cyber') { cyberIdx = ci; break; }
    }
    var pickIdx = cyberIdx >= 0 ? cyberIdx : Math.floor(rand(s) * tp.hand.length);
    var gotCard = tp.hand.splice(pickIdx, 1)[0];
    p.hand.push(gotCard);
    if (p.hand.length > 1) {
      var giveIdx = 0;
      for (var gi = 0; gi < p.hand.length; gi++) {
        if (p.hand[gi] !== gotCard) { giveIdx = gi; break; }
      }
      var giveCard = p.hand.splice(giveIdx, 1)[0];
      tp.hand.push(giveCard);
      events.push(p.name + ' меняется: отдаёт ' + artifactById(giveCard).name + ' и берёт ' + artifactById(gotCard).name + '.');
    } else {
      events.push(p.name + ' забирает ' + artifactById(gotCard).name + '.');
    }`;

const newBlock = `    /* что взять у цели: если игрок не указал — киберпанк, иначе случайная карта */
    var takeIdx;
    if (picks.take !== undefined && picks.take !== null) {
      takeIdx = Number(picks.take);
      if (takeIdx < 0 || takeIdx >= tp.hand.length) return { ok: false, text: 'Такого артефакта у цели нет.' };
    } else {
      takeIdx = -1;
      for (var ci = 0; ci < tp.hand.length; ci++) {
        if (artifactById(tp.hand[ci]).world === 'cyber') { takeIdx = ci; break; }
      }
      if (takeIdx < 0) takeIdx = Math.floor(rand(s) * tp.hand.length);
    }

    var gotCard = tp.hand.splice(takeIdx, 1)[0];

    /* что отдать: если игрок не указал — первый подходящий артефакт */
    var giveIdx;
    if (picks.give !== undefined && picks.give !== null) {
      giveIdx = Number(picks.give);
      if (giveIdx < 0 || giveIdx >= p.hand.length) return { ok: false, text: 'Такого своего артефакта нет.' };
    } else {
      giveIdx = 0;
      for (var gi = 0; gi < p.hand.length; gi++) {
        if (gi !== giveIdx || gi === 0) { giveIdx = gi; break; }
      }
    }

    p.hand.push(gotCard);

    if (p.hand.length > 1) {
      var giveCard = p.hand.splice(giveIdx, 1)[0];
      tp.hand.push(giveCard);
      events.push(p.name + ' меняется: отдаёт ' + artifactById(giveCard).name + ' и берёт ' + artifactById(gotCard).name + '.');
    } else {
      events.push(p.name + ' забирает ' + artifactById(gotCard).name + '.');
    }`;

if (!s.includes(oldBlock)) throw new Error('не найден блок обмена Мирай');
s = s.replace(oldBlock, newBlock);
fs.writeFileSync(p, s, 'utf8');
console.log('движок: обмен Мирай принимает выбор карт');
