import fs from 'node:fs';

const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`          smkT.scanOwner = actor.idx;
          smkT.scanDelay = 1;
          smkT.scanBonusUsed = false;
          events.push(smkT.name + ': аналитический скан (наложил ' + actor.name + ').');`,
  `          smkT.scanOwner = actor.idx;
          smkT.scanDelay = 1;
          smkT.scanBonusUsed = true;
          actor.extraActions += 1;
          actor.grantedThisAction = true;
          actor.scanBonusTarget = smkT.idx;
          events.push(smkT.name + ': аналитический скан (наложил ' + actor.name + ').');
          events.push('Аналитический скан: ' + actor.name + ' получает дополнительное действие по цели ' + smkT.name + '.');`,
  'выдача дополнительного действия сканом');

rep(`  var scanActionTargetIdx = scanActionTarget(p, actionId, picks);
  var scanAoeNow = false;
  if (actionId === 'ability') {
    var scanAbAoe = p.abilities[Number(picks.ability)];
    if (scanAbAoe) {
      var scanDefAoe = scanAbAoe;
      if (scanAbAoe.modes) scanDefAoe = scanAbAoe.modes[picks.mode];
      if (scanDefAoe) scanAoeNow = hasAoeDamageOps(scanDefAoe.ops || []);
    }
  } else if (actionId === 'useArtifact') {
    var scanArtAoe = artifactById(p.hand[Number(picks.artifact)]);
    if (scanArtAoe) scanAoeNow = hasAoeDamageOps(scanArtAoe.ops || []);
  }
  var scanBonusAtStart`,
  `  var scanActionTargetIdx = scanActionTarget(p, actionId, picks);
  var scanBonusAtStart`,
  'удаление подготовки аое-скана');

rep(`  /* аналитический скан: аое-урон при наличии отсканированной цели даёт дополнительное действие по ней */
  if (p.alive && !freeAction && scanAoeNow) {
    var scanP = p.scanAoeHit !== null && p.scanAoeHit !== undefined ? s.players[p.scanAoeHit] : null;
    if (scanP && scanP.alive && scanP.scanOwner === p.idx && !scanP.scanBonusUsed) {
      scanP.scanBonusUsed = true;
      p.extraActions += 1;
      p.grantedThisAction = true;
      p.scanBonusTarget = scanP.idx;
      events.push('Аналитический скан: ' + p.name + ' получает дополнительное действие по цели ' + scanP.name + '.');
    }
  }

`,
  '',
  'удаление аое-триггера скана');

rep(`    scanBonusTarget: null,
    scanAoeHit: null,`,
  `    scanBonusTarget: null,`,
  'удаление поля scanAoeHit');

rep(`  var freeAction = false;
  p.scanAoeHit = null;`,
  `  var freeAction = false;`,
  'удаление сброса scanAoeHit');

rep(`  if (opts && opts.aoe && opts.attacker !== undefined && opts.attacker !== null && t.scanOwner === opts.attacker && (hitShieldLost + hitHpLost) > 0) {
    s.players[opts.attacker].scanAoeHit = targetIdx;
  }
`,
  '',
  'удаление отметки попадания аое');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);
