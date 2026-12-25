import fs from 'node:fs';

/* 1. Артефакт: подробное и краткое описание */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const oldLine = "art('gravitaciya', 'Гравитационная ловушка', 'space', 3, 'наносит по 2 урона соседям; до своего хода они не могут наносить вам урон ни атакой, ни картами', [{ t: 'dmg', who: 'neighbors', n: 2 }, { t: 'noAttackNeighbors' }])";
const newLine = "art('gravitaciya', 'Гравитационная ловушка', 'space', 3, 'наносит по 2 урона соседям; до своего хода они не могут выбирать вас целью направленных атак, способностей и артефактов, наносящих урон; аое-урон по вам разрешён', [{ t: 'dmg', who: 'neighbors', n: 2 }, { t: 'noAttackNeighbors' }])";
if (!c.includes(oldLine)) throw new Error('не найдена строка гравитационной ловушки');
c = c.replace(oldLine, newLine);
const oldShort = '"Гравитационная ловушка": "наносит по 2 урона соседям; до своего хода они не могут наносить вам урон"';
const newShort = '"Гравитационная ловушка": "наносит по 2 урона соседям; до своего хода они не могут выбирать вас целью урона"';
if (!c.includes(oldShort)) throw new Error('не найдено краткое описание гравитационной ловушки');
c = c.replace(oldShort, newShort);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: гравитационная ловушка уточнена');

/* 2. Движок */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
const start = e.indexOf('function trapBlocksTarget(s, p, picks) {');
if (start < 0) throw new Error('не найдена trapBlocksTarget');
let depth = 0, end = -1;
for (let i = start; i < e.length; i++) {
  if (e[i] === '{') depth++;
  else if (e[i] === '}') {
    depth--;
    if (depth === 0) { end = i + 1; break; }
  }
}
if (end < 0) throw new Error('не найден конец trapBlocksTarget');
const newFn = `function trapBlocksTarget(s, p, picks) {
  if (p.noTargetIdx === null || p.noTargetIdx === undefined) return null;

  var forbidden = p.noTargetIdx;

  var isArtifact = picks.ability === undefined;
  var def = null;
  if (isArtifact) {
    if (picks.artifact === undefined) return null;
    def = artifactById(p.hand[Number(picks.artifact)]);
  } else {
    def = p.abilities[Number(picks.ability)];
  }
  if (!def) return null;

  if (def.modes) {
    if (picks.mode === undefined || picks.mode === null) return null;
    def = def.modes[picks.mode];
    if (!def) return null;
  }

  var targetDamageTypes = {
    dmg: 1, dmgNoEnergy: 1, dmgMissing: 1, dmgMissingMental: 1, dmgDiff: 1,
    dmgBonusArtifacts: 1, dmgIfArtifacts: 1, shieldBreaker: 1, discardOrDamage: 1,
    drainHp: 1, dot: 1, taunt: 1
  };
  var dealsDirectedDamage = (def.ops || []).some(function (o) {
    return targetDamageTypes[o.t] && o.who === 'target';
  });

  if (dealsDirectedDamage && picks.target === forbidden) {
    return { ok: false, text: 'Гравитационная ловушка: наносить урон ' + s.players[forbidden].dat + ' нельзя.' };
  }

  return null;
}`;
e = e.slice(0, start) + newFn + e.slice(end);
fs.writeFileSync(ep, e, 'utf8');
console.log('движок: ловушка блокирует только направленный урон');

/* 3. Правила */
const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');
const oldRule = "- **Направленный урон и аое.** Обычная атака и карта с выбранной целью — направленный урон. Урон по всем противникам или соседям — аое; он не считается направленным (например, не вызывает ответный урон «Хмельного барьера»).";
const newRule = "- **Направленный урон и аое.** Обычная атака и карта с выбранной целью — направленный урон. Урон по всем противникам или соседям — аое; он не считается направленным (например, не вызывает ответный урон «Хмельного барьера» и не запрещается «Гравитационной ловушкой»).";
if (!g.includes(oldRule)) throw new Error('не найдено правило направленного урона RU');
g = g.replace(oldRule, newRule);
fs.writeFileSync(gp, g, 'utf8');
console.log('правило RU уточнено');

const rp = 'game-lab/tools/en/rules-en.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');
const oldEnRule = "- **Directed damage and area damage.** A basic attack and a card with a chosen target are directed damage. Damage to all opponents or neighbours is area damage; it does not count as directed (for example, it does not trigger the Drunken Barrier's retaliation).";
const newEnRule = "- **Directed damage and area damage.** A basic attack and a card with a chosen target are directed damage. Damage to all opponents or neighbours is area damage; it does not count as directed (for example, it does not trigger the Drunken Barrier's retaliation and is not blocked by Gravity Trap).";
if (!r.includes(oldEnRule)) throw new Error('не найдено правило направленного урона EN');
r = r.replace(oldEnRule, newEnRule);
fs.writeFileSync(rp, r, 'utf8');
console.log('правило EN уточнено');
