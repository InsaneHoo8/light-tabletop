import fs from 'node:fs';

const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО (app): ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* helper */
rep(`  function needsTargetCard(card) {
    if (card.modes) return card.modes.some(function (m) { return m.target; });
    return !!card.target;
  }`,
  `  function needsTargetCard(card) {
    if (card.modes) return card.modes.some(function (m) { return m.target; });
    return !!card.target;
  }

  function dealsDirectedDamage(def) {
    var types = {
      dmg: 1, dmgNoEnergy: 1, dmgMissing: 1, dmgMissingMental: 1, dmgDiff: 1,
      dmgBonusArtifacts: 1, dmgIfArtifacts: 1, shieldBreaker: 1, discardOrDamage: 1,
      drainHp: 1, dot: 1, taunt: 1
    };
    return (def.ops || []).some(function (o) { return types[o.t] && o.who === 'target'; });
  }`,
  'распознавание направленного урона');

/* basic ability target menu */
rep(`      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx) return false;
        if (hitsMode) return lastHitTotal(p.lastHitBy && p.lastHitBy[t.index]) > 0;
        return true;
      }).map(function (t) {`,
  `      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx && dealsDirectedDamage(ab)) return false;
        if (hitsMode) return lastHitTotal(p.lastHitBy && p.lastHitBy[t.index]) > 0;
        return true;
      }).map(function (t) {`,
  'меню цели способности');

/* mode target menu */
rep(`    if (m.target) {
      var targets = E.playerTargets(state, p).map(function (t) {
        return {`,
  `    if (m.target) {
      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx && dealsDirectedDamage(m)) return false;
        return true;
      }).map(function (t) {
        return {`,
  'меню цели варианта способности');

/* artifact target menu */
rep(`      var targets = E.playerTargets(state, p).map(function (t) {
        var q = state.players[t.index];
        var note = '';`,
  `      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx && dealsDirectedDamage(art)) return false;
        return true;
      }).map(function (t) {
        var q = state.players[t.index];
        var note = '';`,
  'меню цели артефакта');

/* status phrase */
rep(`      list.push('не может наносить урон ' + state.players[q.noTargetIdx].name + ' (гравитационная ловушка)');`,
  `      list.push('не может направленно наносить урон ' + state.players[q.noTargetIdx].name + ' (гравитационная ловушка)');`,
  'строка состояния ловушки');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок app: ' + n);

/* EN UI */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
if (!u.includes("'не может направленно наносить урон '")) {
  const lb = u.lastIndexOf('};');
  let head = u.slice(0, lb);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + "  'не может направленно наносить урон ': 'cannot deal directed damage to ',\n" + u.slice(lb);
  fs.writeFileSync(up, u, 'utf8');
  console.log('EN UI ключ уточнён');
}
