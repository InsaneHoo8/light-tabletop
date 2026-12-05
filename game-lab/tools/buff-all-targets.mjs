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

/* 1. прибавка к урону действует на каждую цель, а не на первую */
rep(`          var amountNow = d === 0 ? amount + opBonus : amount;`,
    `          var amountNow = amount + opBonus;`,
    'прибавка всем целям обычного урона');

/* 2. то же для особых расчётов урона */
rep(`          var missVal = op.base + ownBonus + (m === 0 ? buffMissing : 0);`,
    `          var missVal = op.base + ownBonus + buffMissing;`,
    'прибавка всем целям урона по здоровью');

rep(`          var val = Math.min(op.max, lack + op.bonus) + (mm === 0 ? buffMental : 0);`,
    `          var val = Math.min(op.max, lack + op.bonus) + buffMental;`,
    'прибавка всем целям урона по менталке');

rep(`            damage(s, targets[dd], Math.min(op.max, diff) + (dd === 0 ? buffDiff : 0), events, { attacker: actor.idx });`,
    `            damage(s, targets[dd], Math.min(op.max, diff) + buffDiff, events, { attacker: actor.idx });`,
    'прибавка всем целям урона по разнице');

rep(`            damage(s, targets[da], amount + (da === 0 ? buffArt : 0), events, { attacker: actor.idx });`,
    `            damage(s, targets[da], amount + buffArt, events, { attacker: actor.idx });`,
    'прибавка всем целям урона за артефакты');

rep(`          var breakBonus = sb === 0 ? buffBreaker : 0;`,
    `          var breakBonus = buffBreaker;`,
    'прибавка пробивающему по всем целям');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
