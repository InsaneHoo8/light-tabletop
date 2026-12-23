import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok движок: ' + label);
}

/* 1. Поле ответного урона */
rep(`    shieldPunish: 0,
    shieldAllPunish: 0,`,
  `    shieldPunish: 0,
    shieldAllPunish: 0,
    retal: 0,`,
  'поле ответного урона');

/* 2. Установка ответного урона щитом */
rep(`        if (op.punish) actor.shieldPunish = op.punish;`,
  `        if (op.retal) actor.retal = op.retal;
        if (op.punish) actor.shieldPunish = op.punish;`,
  'установка ответного урона');

/* 3. Снятие при разрушении щита */
rep(`  if (t.shieldCards.length) {
    t.shieldCards = [];
    events.push('Щит ' + t.gen + ' разрушен, карта уходит в сброс.');
  }`,
  `  if (t.shieldCards.length) {
    t.shieldCards = [];
    events.push('Щит ' + t.gen + ' разрушен, карта уходит в сброс.');
  }
  t.retal = 0;`,
  'снятие ответного урона при разрушении');

/* 4. Захват флага барьера до возможного разрушения щита */
rep(`  var hitShieldLost = 0;
  var hitShieldBroke = false;
  var hitShieldCards = [];`,
  `  var hitShieldLost = 0;
  var hitShieldBroke = false;
  var hitShieldCards = [];
  var barrierArmed = !!(opts && opts.directed === true && opts.attacker !== undefined && opts.attacker !== null &&
    opts.attacker !== targetIdx && !opts.noRetal && t.retal > 0 && t.shield > 0);
  var barrierAmount = t.retal || 0;`,
  'захват флага хмельного барьера');

/* 5. Снятие при разрушении щита в damage */
rep(`      if (t.shield <= 0) {
        hitShieldBroke = true;
        if (t.shieldCards.length) {
          hitShieldCards = t.shieldCards.slice();
          t.shieldCards = [];
          events.push('Щит ' + t.gen + ' разрушен, карта уходит в сброс.');
        }
      }`,
  `      if (t.shield <= 0) {
        hitShieldBroke = true;
        if (t.shieldCards.length) {
          hitShieldCards = t.shieldCards.slice();
          t.shieldCards = [];
          events.push('Щит ' + t.gen + ' разрушен, карта уходит в сброс.');
        }
        t.retal = 0;
      }`,
  'снятие ответного урона при ударе');

/* 6. Не сбрасывать серию анти-бутерброда служебным уроном барьера */
rep(`  if (hitShieldLost + hitHpLost > 0) {
    if (opts && opts.attacker !== undefined && opts.attacker !== null) noteAntiHit(s, t, opts.attacker, events);
    else t.antiChain = [];
  }
  if (dmg <= 0) return 0;`,
  `  if (hitShieldLost + hitHpLost > 0) {
    if (opts && opts.attacker !== undefined && opts.attacker !== null) noteAntiHit(s, t, opts.attacker, events);
    else if (!opts || !opts.noAnti) t.antiChain = [];
  }
  if (barrierArmed && (hitShieldLost + hitHpLost) > 0) {
    var barrierTarget = s.players[opts.attacker];
    if (barrierTarget && barrierTarget.alive) {
      events.push('Хмельный барьер срабатывает.');
      damage(s, opts.attacker, barrierAmount, events, { directed: true, noAnti: true, noRetal: true });
    }
  }
  if (dmg <= 0) return 0;`,
  'ответный удар Хмельного барьера');

/* 7. Направленный урон в остальных операциях */
rep(`    damage(s, targets[m], missVal, events, { attacker: actor.idx });`,
  `    damage(s, targets[m], missVal, events, { attacker: actor.idx, directed: op.who === 'target' });`,
  'направленность dmgMissing');
rep(`    damage(s, targets[mm], val, events, { attacker: actor.idx });`,
  `    damage(s, targets[mm], val, events, { attacker: actor.idx, directed: op.who === 'target' });`,
  'направленность dmgMissingMental');
rep(`      damage(s, targets[dd], Math.min(op.max, diff) + buffDiff, events, { attacker: actor.idx });`,
  `      damage(s, targets[dd], Math.min(op.max, diff) + buffDiff, events, { attacker: actor.idx, directed: op.who === 'target' });`,
  'направленность dmgDiff');
rep(`    damage(s, targets[dba], op.base + dbaBonus + buffArtBonus, events, { attacker: actor.idx });`,
  `    damage(s, targets[dba], op.base + dbaBonus + buffArtBonus, events, { attacker: actor.idx, directed: op.who === 'target' });`,
  'направленность dmgBonusArtifacts');
rep(`            damage(s, targets[da], amount + buffArt, events, { attacker: actor.idx });`,
  `            damage(s, targets[da], amount + buffArt, events, { attacker: actor.idx, directed: op.who === 'target' });`,
  'направленность dmgIfArtifacts');
rep(`            damage(s, targets[sb], op.through + breakBonus, events, { attacker: actor.idx, pierce: true });`,
  `            damage(s, targets[sb], op.through + breakBonus, events, { attacker: actor.idx, pierce: true, directed: op.who === 'target' });`,
  'направленность shieldBreaker (щит)');
rep(`            damage(s, targets[sb], op.plain + breakBonus, events, { attacker: actor.idx });`,
  `            damage(s, targets[sb], op.plain + breakBonus, events, { attacker: actor.idx, directed: op.who === 'target' });`,
  'направленность shieldBreaker (без щита)');
rep(`      damage(s, targets[dod], op.n, events, { attacker: actor.idx });`,
  `      damage(s, targets[dod], op.n, events, { attacker: actor.idx, directed: op.who === 'target' });`,
  'направленность discardOrDamage');
rep(`          damage(s, targets[dh], lost, events, { attacker: actor.idx, pierce: true, drain: true });`,
  `          damage(s, targets[dh], lost, events, { attacker: actor.idx, pierce: true, drain: true, directed: op.who === 'target' });`,
  'направленность drainHp');
rep(`          damage(s, victim, s.players[targets[0]].dmg + (op.bonus || 0), events, { attacker: targets[0] });`,
  `          damage(s, victim, s.players[targets[0]].dmg + (op.bonus || 0), events, { attacker: targets[0], directed: true });`,
  'направленность puppet');

fs.writeFileSync(p, s, 'utf8');
console.log('правок движка: ' + n);

/* 8. Описание карты */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const oldCard = "desc: 'пять щита; пока он держится, при получении урона любая цель получает один урон'";
const newCard = "desc: 'пять щита; пока щит держится, каждый, кто направленно атакует Борю обычной атакой, способностью или артефактом, получает 1 урона; аое-урон не действует'";
if (!c.includes(oldCard)) throw new Error('не найдено описание хмельного барьера');
c = c.replace(oldCard, newCard);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: хмельной барьер');

/* 9. Описания из операций */
const dp = 'game-lab/tools/desc-from-ops.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');
const oldRuShield = "    case 'shield':\n      if (op.lessIfFewArtifacts !== undefined) {";
if (!d.includes("op.retal")) {
  const ruBlock = `    case 'shield':
      if (op.retal) {
        return 'даёт ' + NUM(n) + ' щита до разрушения; пока щит держится, направленная атака по вам наносит атакующему ' + NUM(op.retal) + ' урона (аое-урон не действует)';
      }
      if (op.lessIfFewArtifacts !== undefined) {`;
  d = d.replace(`    case 'shield':
      if (op.lessIfFewArtifacts !== undefined) {`, ruBlock);
  fs.writeFileSync(dp, d, 'utf8');
  console.log('RU описание барьера');
}

const enp = 'game-lab/tools/en/desc-en.mjs';
let en = fs.readFileSync(enp, 'utf8').replace(/\r\n/g, '\n');
if (!en.includes("op.retal")) {
  const enBlock = `    case 'shield':
      if (op.retal) {
        return 'gives ' + NUM(n) + ' shield until broken; while it holds, a directed attack against you deals ' + NUM(op.retal) + ' damage to the attacker (area damage does not trigger it)';
      }
      if (op.lessIfFewArtifacts !== undefined) {`;
  en = en.replace(`    case 'shield':
      if (op.lessIfFewArtifacts !== undefined) {`, enBlock);
  fs.writeFileSync(enp, en, 'utf8');
  console.log('EN описание барьера');
}
