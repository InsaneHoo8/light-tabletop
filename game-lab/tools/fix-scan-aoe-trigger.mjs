import fs from 'node:fs';

/* ================= 1. Движок ================= */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function erep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok движок: ' + label);
}

/* helper: есть ли в операциях аое-урон */
erep(`function scanActionTarget(p, actionId, picks) {`,
  `function hasAoeDamageOps(ops) {
  var damageTypes = { dmg: 1, dmgNoEnergy: 1, dmgMissing: 1, dmgDiff: 1, dmgBonusArtifacts: 1, drainHp: 1, shieldBreaker: 1 };
  for (var ha = 0; ha < (ops || []).length; ha++) {
    var ho = ops[ha];
    if (damageTypes[ho.t] && (ho.who === 'others' || ho.who === 'neighbors' || ho.who === 'othersNotTarget')) return true;
  }
  return false;
}

function scanActionTarget(p, actionId, picks) {`,
  'определение аое-урона');

/* захват признака аое-действия */
erep(`  var scanActionTargetIdx = scanActionTarget(p, actionId, picks);
  var scanBonusAtStart = p.scanBonusTarget !== null && p.scanBonusTarget !== undefined ? p.scanBonusTarget : null;`,
  `  var scanActionTargetIdx = scanActionTarget(p, actionId, picks);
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
  var scanBonusAtStart = p.scanBonusTarget !== null && p.scanBonusTarget !== undefined ? p.scanBonusTarget : null;`,
  'захват аое-действия');

/* новый триггер вместо старого */
erep(`  /* аналитический скан: первое действие по цели даёт дополнительное действие */
  if (p.alive && !freeAction && scanActionTargetIdx !== null && scanActionTargetIdx !== undefined) {
    var scanP = s.players[scanActionTargetIdx];
    if (scanP && scanP.alive && scanP.scanOwner === p.idx && scanP.scanDelay === 0 && !scanP.scanBonusUsed) {
      scanP.scanBonusUsed = true;
      p.extraActions += 1;
      p.grantedThisAction = true;
      p.scanBonusTarget = scanActionTargetIdx;
      events.push('Аналитический скан: ' + p.name + ' получает дополнительное действие по цели ' + scanP.name + '.');
    }
  }`,
  `  /* аналитический скан: аое-урон при наличии отсканированной цели даёт дополнительное действие по ней */
  if (p.alive && !freeAction && scanAoeNow) {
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
  'триггер скана по аое-урону');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);

/* ================= 2. Карта ================= */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const oldCard = "desc: 'тратит действие; цель теряет две менталки; вы видите её артефакты и способности; на цели остаётся скан до конца вашего следующего хода: первое ваше действие по этой цели даёт вам дополнительное действие'";
const newCard = "desc: 'тратит действие; цель теряет две менталки; вы видите её артефакты и способности; на цели остаётся скан до конца вашего следующего хода: если в свой ход вы нанесёте аое-урон способностью или артефактом, то получите дополнительное действие, которое можно потратить только на отсканированную цель'";
if (!c.includes(oldCard)) throw new Error('не найдено описание скана');
c = c.replace(oldCard, newCard);
fs.writeFileSync(cp, c, 'utf8');
console.log('описание карты обновлено');

/* ================= 3. Описания из операций ================= */
const dp = 'game-lab/tools/desc-from-ops.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');
const oldRu = "return 'накладывает скан: до конца вашего следующего хода первое ваше действие по цели даёт дополнительное действие';";
const newRu = "return 'накладывает скан: до конца вашего следующего хода аое-урон даёт дополнительное действие, которое можно потратить только на отсканированную цель';";
if (!d.includes(oldRu)) throw new Error('не найдено RU описание scanMark');
d = d.replace(oldRu, newRu);
fs.writeFileSync(dp, d, 'utf8');
console.log('RU описание scanMark обновлено');

const enp = 'game-lab/tools/en/desc-en.mjs';
let en = fs.readFileSync(enp, 'utf8').replace(/\r\n/g, '\n');
const oldEn = "return 'marks the target: until the end of your next turn, your first action against that target grants an extra action';";
const newEn = "return 'marks the target: until the end of your next turn, area damage grants an extra action that can only be spent on the scanned target';";
if (!en.includes(oldEn)) throw new Error('не найдено EN описание scanMark');
en = en.replace(oldEn, newEn);
fs.writeFileSync(enp, en, 'utf8');
console.log('EN описание scanMark обновлено');
