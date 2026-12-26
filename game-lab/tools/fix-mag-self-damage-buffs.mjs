import fs from 'node:fs';

/* ============ 1. Движок ============ */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok движок: ' + label);
}

/* self-damage ability buffs for Mad Mage */
rep(`  var buffAllowed = !(actor.charId === 'hrom' && ctx && ctx.sourceKind === 'artifact' && ctx.sourceWorld !== 'cyber');
  var actionBuff = actor.buff > 0 && buffAllowed ? actor.buff : 0;`,
  `  var buffAllowed = !(actor.charId === 'hrom' && ctx && ctx.sourceKind === 'artifact' && ctx.sourceWorld !== 'cyber');
  var selfBuffAllowed = actor.charId === 'mag' && !(ctx && ctx.sourceKind === 'artifact');
  var actionBuff = actor.buff > 0 && buffAllowed ? actor.buff : 0;`,
  'условие бафов самоурона Мага');

rep(`if (actionBuff > 0 && op.who !== 'self') opBonusNE = useBuff();`,
  `if (actionBuff > 0 && (op.who !== 'self' || selfBuffAllowed)) opBonusNE = useBuff();`,
  'баф dmgNoEnergy по себе');

rep(`if (actionBuff > 0 && op.who !== 'self') opBonus = useBuff();`,
  `if (actionBuff > 0 && (op.who !== 'self' || selfBuffAllowed)) opBonus = useBuff();`,
  'баф dmg по себе');

rep(`          var amountNow = amount + opBonus;
          var dealt = damage(s, targets[d], amountNow, events, { attacker: actor.idx, pierce: op.pierce, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget' });`,
  `          var amountNow = amount + opBonus;
          var dealt = damage(s, targets[d], amountNow, events, { attacker: actor.idx, pierce: op.pierce, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget', selfBuff: selfBuffAllowed && op.who === 'self' });`,
  'передача признака самоурона в damage');

rep(`      damage(s, targets[ne], baseNE + opBonusNE, events, { attacker: actor.idx, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget' });`,
  `      damage(s, targets[ne], baseNE + opBonusNE, events, { attacker: actor.idx, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget', selfBuff: selfBuffAllowed && op.who === 'self' });`,
  'передача признака самоурона в dmgNoEnergy');

rep(`    if (atkP && atkP.buffAll) dmg = dmg + atkP.buffAll;
    if (atkP && atkP.antiDamage > 0 && opts.attacker !== targetIdx) {`,
  `    if (atkP && atkP.buffAll && (opts.attacker !== targetIdx || opts.selfBuff)) dmg = dmg + atkP.buffAll;
    if (atkP && atkP.antiDamage > 0 && (opts.attacker !== targetIdx || opts.selfBuff)) {`,
  'бафы all/анти-бутерброд по себе для Мага');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);

/* ============ 2. Правила ============ */
const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');
const oldRule = "add('- **Скан.** «Аналитический скан» даёт вам дополнительное действие в этот ход, которое можно потратить только на направленное действие (атаку, способность или артефакт) по выбранной цели.');";
const newRule = oldRule + "\nadd('- **Безумный Маг.** Любые прибавки к урону (бафы, анти-бутерброд) увеличивают и самоурон его способностей, которые бьют и по нему самому.');";
if (!g.includes('Безумный Маг.** Любые прибавки')) {
  if (!g.includes(oldRule)) throw new Error('не найдено правило скана RU для вставки');
  g = g.replace(oldRule, newRule);
  fs.writeFileSync(gp, g, 'utf8');
  console.log('RU правило Мага добавлено');
}

const rp = 'game-lab/tools/en/rules-en.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');
const oldEn = '- **Scan.** Analytical Scan gives you an extra action this turn that can only be spent on a directed action (attack, ability, or artifact) against the chosen target.';
const newEn = oldEn + '\n- **Mad Mage.** Any damage bonuses (buffs, anti-sandwich) also increase the self-damage of his abilities that hit him.';
if (!r.includes('**Mad Mage.** Any damage bonuses')) {
  if (!r.includes(oldEn)) throw new Error('не найдено правило скана EN для вставки');
  r = r.replace(oldEn, newEn);
  fs.writeFileSync(rp, r, 'utf8');
  console.log('EN правило Мага добавлено');
}
