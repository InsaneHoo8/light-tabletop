import fs from 'node:fs';

const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label, replaceAll) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  if (replaceAll) e = e.split(old).join(neu);
  else e = e.replace(old, neu);
  n++;
  console.log('ok движок: ' + label);
}

/* поле */
rep(`    scanOwner: null,
    scanDelay: 0,
    scanBonusUsed: false,
    scanBonusTarget: null,`,
  `    scanOwner: null,
    scanDelay: 0,
    scanBonusUsed: false,
    scanBonusTarget: null,
    scanAoeHit: null,`,
  'поле попадания аое по скану');

/* сброс в начале действия */
rep(`  picks = picks || {};
  var p = me(s);
  var events = [];
  var freeAction = false;`,
  `  picks = picks || {};
  var p = me(s);
  var events = [];
  var freeAction = false;
  p.scanAoeHit = null;`,
  'сброс отметки попадания аое');

/* метка попадания аое по отсканированной цели */
rep(`  var hitHpLost = dmg > 0 ? dmg : 0;
  if (opts && opts.attacker !== undefined && opts.attacker !== null && (hitShieldLost > 0 || hitHpLost > 0)) {`,
  `  var hitHpLost = dmg > 0 ? dmg : 0;
  if (opts && opts.aoe && opts.attacker !== undefined && opts.attacker !== null && t.scanOwner === opts.attacker && (hitShieldLost + hitHpLost) > 0) {
    s.players[opts.attacker].scanAoeHit = targetIdx;
  }
  if (opts && opts.attacker !== undefined && opts.attacker !== null && (hitShieldLost > 0 || hitHpLost > 0)) {`,
  'метка попадания аое');

/* aoe во всех вызовах урона */
rep(`directed: op.who === 'target'`,
  `directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget'`,
  'флаг аое у вызовов урона', true);

/* ограничение бонусного действия для всех и только направленные */
rep(`    } else if (s.humanIdx === p.idx && (actionId === 'attack' || actionId === 'ability' || actionId === 'useArtifact' || actionId === 'trade')) {`,
  `    } else if (actionId === 'attack' || actionId === 'ability' || actionId === 'useArtifact') {`,
  'ограничение бонусного действия скана');
rep(`        return { ok: false, text: 'Бонусное действие можно потратить только на отсканированную цель.' };`,
  `        return { ok: false, text: 'Бонусное действие скана можно потратить только на направленное действие по отсканированной цели.' };`,
  'сообщение о бонусном действии');

/* бонус только если аое реально задело отсканированную цель */
rep(`  if (p.alive && !freeAction && scanAoeNow) {
    var scanP = null;
    for (var scanI = 0; scanI < s.players.length; scanI++) {
      var scanQ = s.players[scanI];
      if (scanI !== p.idx && scanQ.alive && scanQ.scanOwner === p.idx && !scanQ.scanBonusUsed) { scanP = scanQ; break; }
    }
    if (scanP) {
      scanP.scanBonusUsed = true;
      p.extraActions += 1;
      p.grantedThisAction = true;
      p.scanBonusTarget = scanP.idx;
      events.push('Аналитический скан: ' + p.name + ' получает дополнительное действие по цели ' + scanP.name + '.');
    }
  }`,
  `  if (p.alive && !freeAction && scanAoeNow) {
    var scanP = p.scanAoeHit !== null && p.scanAoeHit !== undefined ? s.players[p.scanAoeHit] : null;
    if (scanP && scanP.alive && scanP.scanOwner === p.idx && !scanP.scanBonusUsed) {
      scanP.scanBonusUsed = true;
      p.extraActions += 1;
      p.grantedThisAction = true;
      p.scanBonusTarget = scanP.idx;
      events.push('Аналитический скан: ' + p.name + ' получает дополнительное действие по цели ' + scanP.name + '.');
    }
  }`,
  'бонус скана только за попадание по цели');

/* бот: бонусное действие скана только по отсканированной цели */
rep(`  /* ловушка: бот не выбирает действия, которые вредят её владельцу */`,
  `  /* скан: бонусное действие только по отсканированной цели */
  if (p.scanBonusTarget !== null && p.scanBonusTarget !== undefined) {
    out = out.filter(function (c) {
      if (c.action === 'attack') return c.picks && Number(c.picks.target) === p.scanBonusTarget;
      if (c.action === 'ability') {
        var scanBotAb = p.abilities[Number(c.picks.ability)];
        if (scanBotAb && scanBotAb.freeAction) return true;
        return c.picks && c.picks.target !== undefined && c.picks.target !== null && Number(c.picks.target) === p.scanBonusTarget;
      }
      if (c.action === 'useArtifact') {
        var scanBotArt = artifactById(p.hand[Number(c.picks.artifact)]);
        if (scanBotArt && scanBotArt.freeAction) return true;
        return c.picks && c.picks.target !== undefined && c.picks.target !== null && Number(c.picks.target) === p.scanBonusTarget;
      }
      return true;
    });
    if (!out.length) out.push({ action: 'pass', picks: {}, score: 1 });
  }

  /* ловушка: бот не выбирает действия, которые вредят её владельцу */`,
  'бот: бонус скана только по цели');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);

/* EN правило */
const tp = 'game-lab/i18n/en-engine.js';
let t = fs.readFileSync(tp, 'utf8').replace(/\r\n/g, '\n');
if (!t.includes('The scan bonus action can only be spent on a directed action against the scanned target.')) {
  const anchor = `  rules: [`;
  t = t.replace(anchor, anchor + `\n    [/^Бонусное действие скана можно потратить только на направленное действие по отсканированной цели\\.$/, 'The scan bonus action can only be spent on a directed action against the scanned target.'],`);
  fs.writeFileSync(tp, t, 'utf8');
  console.log('EN правило бонусного действия скана добавлено');
}
