import fs from 'node:fs';

/* 1. Карта: скан даёт дополнительное действие сразу, без аое-условия */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const oldDesc = "desc: 'тратит действие; цель теряет две менталки; вы видите её артефакты и способности; до конца вашего следующего хода на ней остаётся скан: аое-урон по ней способностью или артефактом даёт вам дополнительное действие, которое можно потратить только на направленное действие (атаку, способность или артефакт) по этой цели; аое-способности для этого действия не подходят'";
const newDesc = "desc: 'тратит действие; цель теряет две менталки; вы видите её артефакты и способности; вы получаете дополнительное действие, которое можно потратить только на направленное действие (атаку, способность или артефакт) по этой цели'";
if (!c.includes(oldDesc)) throw new Error('не найдено описание скана');
c = c.replace(oldDesc, newDesc);
const oldShort = '"Аналитический скан": "цель теряет 2 менталки; вы видите её руку; до конца вашего следующего хода аое-урон по ней даёт дополнительное действие только для направленного действия по ней"';
const newShort = '"Аналитический скан": "цель теряет 2 менталки; вы видите её руку; вы получаете дополнительное действие, которое можно потратить только на направленное действие по этой цели"';
if (!c.includes(oldShort)) throw new Error('не найдено краткое описание скана');
c = c.replace(oldShort, newShort);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: описание скана обновлено');

/* 2. Правила */
const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');
const oldRule = "add('- **Скан.** «Аналитический скан» держится до конца вашего следующего хода. Пока скан на цели, аое-урон способностью или артефактом, который реально задел эту цель, даёт вам дополнительное действие. Это действие можно потратить только на направленное действие (атаку, способность или артефакт) по отсканированной цели; аое-способности для него не подходят.');";
const newRule = "add('- **Скан.** «Аналитический скан» даёт вам дополнительное действие, которое можно потратить только на направленное действие (атаку, способность или артефакт) по выбранной цели.');";
if (!g.includes(oldRule)) throw new Error('не найдено правило скана RU');
g = g.replace(oldRule, newRule);
fs.writeFileSync(gp, g, 'utf8');
console.log('правило скана RU обновлено');

const rp = 'game-lab/tools/en/rules-en.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');
const oldEn = "- **Scan.** Analytical Scan lasts until the end of your next turn. While the target is scanned, area damage from an ability or artifact that actually hit that target grants you an extra action. This action can only be spent on a directed action (attack, ability, or artifact) against the scanned target; area abilities cannot be used for it.";
const newEn = "- **Scan.** Analytical Scan gives you an extra action that can only be spent on a directed action (attack, ability, or artifact) against the chosen target.";
if (!r.includes(oldEn)) throw new Error('не найдено правило скана EN');
r = r.replace(oldEn, newEn);
fs.writeFileSync(rp, r, 'utf8');
console.log('правило скана EN обновлено');

/* 3. Движок */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label, all) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  e = all ? e.split(old).join(neu) : e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* скан сразу даёт дополнительное действие */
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

/* убрать подготовку аое-скана */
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

/* убрать старый триггер по аое */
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

/* убрать поле/отметку аое */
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
