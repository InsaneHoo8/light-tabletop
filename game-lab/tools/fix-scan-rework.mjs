import fs from 'node:fs';

/* ================= 1. Карта ================= */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const oldCard = "{ id: 'scan', name: 'Аналитический скан', cost: 1, target: true, freeAction: true, desc: 'не расходует действие; цель теряет две менталки; вы видите и артефакты, и способности цели', ops: [{ t: 'mental', who: 'target', n: -2 }, { t: 'look', who: 'target' }] },";
const newCard = "{ id: 'scan', name: 'Аналитический скан', cost: 1, target: true, desc: 'тратит действие; цель теряет две менталки; вы видите её артефакты и способности; на цели остаётся скан до конца вашего следующего хода: первое ваше действие по этой цели даёт вам дополнительное действие', ops: [{ t: 'mental', who: 'target', n: -2 }, { t: 'look', who: 'target' }, { t: 'scanMark', who: 'target' }] },";
if (!c.includes(oldCard)) throw new Error('не найден аналитический скан');
c = c.replace(oldCard, newCard);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: аналитический скан');

/* ================= 2. Движок ================= */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok движок: ' + label);
}

/* поля игрока */
rep(`    comboNeuroUsed: false,
    lastHitBy: {},`,
  `    comboNeuroUsed: false,
    scanOwner: null,
    scanDelay: 0,
    scanBonusUsed: false,
    scanBonusTarget: null,
    lastHitBy: {},`);

/* операция установки скана */
rep(`      case 'cancelLast': {`,
  `      case 'scanMark': {
        for (var smk = 0; smk < targets.length; smk++) {
          var smkT = s.players[targets[smk]];
          smkT.scanOwner = actor.idx;
          smkT.scanDelay = 1;
          smkT.scanBonusUsed = false;
          events.push(smkT.name + ': аналитический скан (наложил ' + actor.name + ').');
        }
        break;
      }

      case 'cancelLast': {`,
  'операция scanMark');

/* бот оценивает скан */
rep(`    else if (op.t === 'mark' || op.t === 'tax' || op.t === 'noAttack' || op.t === 'noAbilities' || op.t === 'noArtifacts') val += 2.0 * count;`,
  `    else if (op.t === 'mark' || op.t === 'tax' || op.t === 'noAttack' || op.t === 'noAbilities' || op.t === 'noArtifacts') val += 2.0 * count;
    else if (op.t === 'scanMark') val += 3.0 * count;`,
  'оценка скана ботом');

/* helper */
rep(`function apply(s, actionId, picks) {`,
  `function scanActionTarget(p, actionId, picks) {
  if (actionId === 'attack' || actionId === 'trade') {
    return picks.target !== undefined && picks.target !== null ? Number(picks.target) : null;
  }
  if (actionId === 'ability') {
    var ab = p.abilities[Number(picks.ability)];
    if (!ab) return null;
    return picks.target !== undefined && picks.target !== null ? Number(picks.target) : null;
  }
  if (actionId === 'useArtifact') {
    var art = artifactById(p.hand[Number(picks.artifact)]);
    if (!art) return null;
    return picks.target !== undefined && picks.target !== null ? Number(picks.target) : null;
  }
  return null;
}

function apply(s, actionId, picks) {`,
  'функция определения цели действия');

/* очистка скана в конце хода владельца */
rep(`    if (mq.auditOwner === p.idx) {
      if (mq.auditDelay > 0) mq.auditDelay--;
      else { mq.auditBonus = 0; mq.auditOwner = null; }
    }`,
  `    if (mq.auditOwner === p.idx) {
      if (mq.auditDelay > 0) mq.auditDelay--;
      else { mq.auditBonus = 0; mq.auditOwner = null; }
    }
    if (mq.scanOwner === p.idx) {
      if (mq.scanDelay > 0) mq.scanDelay--;
      else {
        mq.scanOwner = null;
        mq.scanBonusUsed = false;
        if (p.scanBonusTarget === mq.idx) p.scanBonusTarget = null;
      }
    }`);

rep(`  p.forceAttack = null;
  p.forceNot = null;`,
  `  p.forceAttack = null;
  p.forceNot = null;
  p.scanBonusTarget = null;`,
  'сброс бонусной цели в конце хода');

/* проверка бонусной цели и запоминание цели действия */
rep(`  if (s.phase !== 'main') return { ok: false, text: 'Сейчас не ваш ход.' };

  if (actionId === 'attack') {`,
  `  if (s.phase !== 'main') return { ok: false, text: 'Сейчас не ваш ход.' };

  var scanActionTargetIdx = scanActionTarget(p, actionId, picks);
  var scanBonusAtStart = p.scanBonusTarget !== null && p.scanBonusTarget !== undefined ? p.scanBonusTarget : null;
  if (p.scanBonusTarget !== null && p.scanBonusTarget !== undefined) {
    var scanBonusP = s.players[p.scanBonusTarget];
    if (!scanBonusP || !scanBonusP.alive) {
      p.scanBonusTarget = null;
    } else if (s.humanIdx === p.idx && (actionId === 'attack' || actionId === 'ability' || actionId === 'useArtifact' || actionId === 'take' || actionId === 'trade')) {
      var scanFreeAct = false;
      if (actionId === 'ability') {
        var scanAbB = p.abilities[Number(picks.ability)];
        if (scanAbB && scanAbB.freeAction) scanFreeAct = true;
      }
      if (actionId === 'useArtifact') {
        var scanArtB = artifactById(p.hand[Number(picks.artifact)]);
        if (scanArtB && scanArtB.freeAction) scanFreeAct = true;
      }
      if (!scanFreeAct && scanActionTargetIdx !== p.scanBonusTarget) {
        return { ok: false, text: 'Бонусное действие можно потратить только на отсканированную цель.' };
      }
    }
  }

  if (actionId === 'attack') {`,
  'проверка бонусной цели');

/* выдача дополнительного действия после первого действия по цели */
rep(`  /* если карта оставила выбор за игроком, ход не передаём */`,
  `  /* аналитический скан: первое действие по цели даёт дополнительное действие */
  if (p.alive && !freeAction && scanActionTargetIdx !== null && scanActionTargetIdx !== undefined) {
    var scanP = s.players[scanActionTargetIdx];
    if (scanP && scanP.alive && scanP.scanOwner === p.idx && scanP.scanDelay === 0 && !scanP.scanBonusUsed) {
      scanP.scanBonusUsed = true;
      p.extraActions += 1;
      p.grantedThisAction = true;
      p.scanBonusTarget = scanActionTargetIdx;
      events.push('Аналитический скан: ' + p.name + ' получает дополнительное действие по цели ' + scanP.name + '.');
    }
  }

  /* бонусное действие израсходовано */
  if (scanBonusAtStart !== null && !freeAction &&
      (actionId === 'attack' || actionId === 'ability' || actionId === 'useArtifact' || actionId === 'take' || actionId === 'trade')) {
    p.scanBonusTarget = null;
  }

  /* если карта оставила выбор за игроком, ход не передаём */`,
  'выдача дополнительного действия');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);

/* ================= 3. Описания из операций ================= */
const dp = 'game-lab/tools/desc-from-ops.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');
const ruAnchor = `    case 'drainHp':`;
if (!d.includes("case 'scanMark'")) {
  d = d.replace(ruAnchor, `    case 'scanMark':
      return 'накладывает скан: до конца вашего следующего хода первое ваше действие по цели даёт дополнительное действие';
` + ruAnchor);
  fs.writeFileSync(dp, d, 'utf8');
  console.log('RU описание scanMark');
}

const ep2 = 'game-lab/tools/en/desc-en.mjs';
let en = fs.readFileSync(ep2, 'utf8').replace(/\r\n/g, '\n');
const enAnchor = `    case 'drainHp':`;
if (!en.includes("case 'scanMark'")) {
  en = en.replace(enAnchor, `    case 'scanMark':
      return 'marks the target: until the end of your next turn, your first action against that target grants an extra action';
` + enAnchor);
  fs.writeFileSync(ep2, en, 'utf8');
  console.log('EN описание scanMark');
}

/* ================= 4. Интерфейс ================= */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
const oldBuff = `    if (q.auditBonus > 0) list.push('системный аудит: урон от ' +
      (q.auditOwner !== null && q.auditOwner !== undefined ? state.players[q.auditOwner].name : 'Мирай') + ' +' + q.auditBonus);`;
const newBuff = oldBuff + `
    if (q.scanOwner !== null && q.scanOwner !== undefined) list.push('аналитический скан (наложил ' + state.players[q.scanOwner].name + ')');
    if (q.scanBonusTarget !== null && q.scanBonusTarget !== undefined) list.push('бонусное действие по цели ' + state.players[q.scanBonusTarget].name);`;
if (!a.includes(oldBuff)) throw new Error('не найден auditBonus в buffLines');
if (!a.includes('аналитический скан (наложил ')) a = a.replace(oldBuff, newBuff);
fs.writeFileSync(ap, a, 'utf8');
console.log('app: строки скана в состояниях');

/* ================= 5. Английские строки и правила ================= */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const uiAdd = {
  'аналитический скан (наложил ': 'analytical scan (applied by ',
  'бонусное действие по цели ': 'bonus action against '
};
let uiExtra = '';
const lastBrace = u.lastIndexOf('};');
for (const [ru, val] of Object.entries(uiAdd)) {
  if (u.includes("'" + ru + "'")) { console.log('уже есть UI: ' + ru); continue; }
  uiExtra += "  '" + ru + "': '" + val.replace(/'/g, "\\'") + "',\n";
}
if (uiExtra) {
  let head = u.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + uiExtra + u.slice(lastBrace);
  fs.writeFileSync(up, u, 'utf8');
  console.log('переводы интерфейса добавлены');
}

const tp = 'game-lab/i18n/en-engine.js';
let t = fs.readFileSync(tp, 'utf8').replace(/\r\n/g, '\n');
const rules = [
  `    [/^Аналитический скан: (.+) получает дополнительное действие по цели (.+)\\.$/, 'Analytical scan: $1 gets an extra action against $2.'],`,
  `    [/^Бонусное действие можно потратить только на отсканированную цель\\.$/, 'The bonus action can only be spent on the scanned target.'],`
];
let rulesExtra = '';
for (const line of rules) {
  const key = line.split('/^')[1].split('/,')[0];
  if (t.includes(key)) { console.log('уже есть правило'); continue; }
  rulesExtra += line + '\n';
}
if (rulesExtra) {
  const anchor = `  rules: [`;
  t = t.replace(anchor, anchor + '\n' + rulesExtra);
  fs.writeFileSync(tp, t, 'utf8');
  console.log('правила EN добавлены');
}
