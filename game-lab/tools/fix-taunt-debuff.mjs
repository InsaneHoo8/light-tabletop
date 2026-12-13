import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`          taunted.forceAttack = actor.idx;
          taunted.tauntDamage = tauntDmg;
          taunted.tauntFrom = actor.idx;
          events.push(taunted.name + ' обязан ударить ' + actor.name + ' и получит ' + tauntDmg + ' урона во время удара.');`,
  `          taunted.forceAttack = actor.idx;
          taunted.tauntDamage = tauntDmg;
          taunted.tauntFrom = actor.idx;
          taunted.weakened = Math.max(taunted.weakened || 0, 2);
          taunted.weakenTurns = Math.max(taunted.weakenTurns || 0, 1);
          events.push(taunted.name + ' обязан ударить ' + actor.name + ' обычной атакой: урон снижен на 2 до конца хода, а во время удара он получит ' + tauntDmg + ' урона.');`,
  'рёв: дебафф на 2 и текст');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);

/* Описание карты */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

const oldDesc = "desc: 'цель обязана ударить Грога и во время своего удара получает четыре урона'";
const newDesc = "desc: 'цель обязана ударить Грога обычной атакой, её урон снижен на 2 до конца её хода, и во время удара она получает четыре урона'";

if (!c.includes(oldDesc)) throw new Error('не найдено описание рёва');
c = c.replace(oldDesc, newDesc);
fs.writeFileSync(cp, c, 'utf8');
console.log('описание обновлено');
