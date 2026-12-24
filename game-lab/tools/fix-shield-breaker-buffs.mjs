import fs from 'node:fs';

/* 1. Движок: бафы увеличивают и урон по щиту */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
const old = `          if (tsb.shield > 0) {
            damage(s, targets[sb], op.through + breakBonus, events, { attacker: actor.idx, pierce: true, directed: op.who === 'target' });
            tsb.shield = Math.max(0, tsb.shield - op.toShield);
            events.push('Щит ' + tsb.gen + ' срезан на ' + op.toShield + '.');
            clearShieldIfBroken(s, tsb, events, actor.idx);
          } else {`;
const neu = `          if (tsb.shield > 0) {
            damage(s, targets[sb], op.through + breakBonus, events, { attacker: actor.idx, pierce: true, directed: op.who === 'target' });
            var shieldBonus = breakBonus + (actor.buffAll || 0);
            if (actor.antiDamage > 0 && actor.idx !== targets[sb]) shieldBonus += actor.antiDamage;
            if (tsb.auditBonus > 0 && tsb.auditOwner === actor.idx) shieldBonus += tsb.auditBonus;
            var shieldCut = Math.min(tsb.shield, op.toShield + shieldBonus);
            tsb.shield = Math.max(0, tsb.shield - op.toShield - shieldBonus);
            events.push('Щит ' + tsb.gen + ' срезан на ' + shieldCut + '.');
            clearShieldIfBroken(s, tsb, events, actor.idx);
          } else {`;
if (!e.includes(old)) throw new Error('не найден shieldBreaker');
e = e.replace(old, neu);
fs.writeFileSync(ep, e, 'utf8');
console.log('движок: бафы увеличивают урон по щиту');

/* 2. Правила */
const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');
const oldRuRule = "add('Пробивающий урон проходит сквозь щит прямо в здоровье и щит при этом не расходует.');";
const newRuRule = oldRuRule + "\nadd('Если способность наносит урон и сквозь щит, и по щиту, любая прибавка к урону увеличивает обе величины.');";
if (g.includes('любая прибавка к урону увеличивает обе величины')) {
  console.log('RU правило уже есть');
} else {
  if (!g.includes(oldRuRule)) throw new Error('не найдено RU правило пробивающего урона');
  g = g.replace(oldRuRule, newRuRule);
  fs.writeFileSync(gp, g, 'utf8');
  console.log('RU правило добавлено');
}

const rp = 'game-lab/tools/en/rules-en.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');
const oldEnRule = 'Piercing damage goes straight through the shield into health and does not consume the shield.';
const newEnRule = oldEnRule + '\n\nWhen an ability deals damage both through the shield and to the shield, any bonus to damage increases both values.';
if (r.includes('any bonus to damage increases both values')) {
  console.log('EN правило уже есть');
} else {
  if (!r.includes(oldEnRule)) throw new Error('не найдено EN правило пробивающего урона');
  r = r.replace(oldEnRule, newEnRule);
  fs.writeFileSync(rp, r, 'utf8');
  console.log('EN правило добавлено');
}
