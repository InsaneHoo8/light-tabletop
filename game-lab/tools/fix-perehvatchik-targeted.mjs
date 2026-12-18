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

/* поля */
erep(`    restrictTarget: null,
    restrictArmed: false,`,
  `    restrictTarget: null,
    restrictArmed: false,
    noAttackAt: null,
    noAttackAtArmed: false,`,
  'поля запрета атаки по одному игроку');

/* операция */
erep(`      case 'noAbilities':`,
  `      case 'noAttackAt':
        for (var naa = 0; naa < targets.length; naa++) {
          s.players[targets[naa]].noAttackAt = actor.idx;
          s.players[targets[naa]].noAttackAtArmed = false;
          events.push(s.players[targets[naa]].name + ' не сможет обычной атакой бить ' + actor.acc + ' до конца своего следующего хода.');
        }
        break;

      case 'noAbilities':`,
  'операция noAttackAt');

/* оценка ботом */
erep(`    else if (op.t === 'scanMark') val += 3.0 * count;`,
  `    else if (op.t === 'scanMark') val += 3.0 * count;
    else if (op.t === 'noAttackAt') val += 2.0 * count;`,
  'оценка noAttackAt');

/* активация ограничения на следующем ходу цели */
erep(`  if (p.restrictTarget !== null) p.restrictArmed = true;`,
  `  if (p.restrictTarget !== null) p.restrictArmed = true;
  if (p.noAttackAt !== null && p.noAttackAt !== undefined) p.noAttackAtArmed = true;`,
  'включение запрета на ходу цели');

/* снятие в конце хода */
erep(`  if (p.restrictArmed) {
    p.restrictArmed = false;
    p.restrictTarget = null;
  }`,
  `  if (p.restrictArmed) {
    p.restrictArmed = false;
    p.restrictTarget = null;
  }
  if (p.noAttackAtArmed) {
    p.noAttackAtArmed = false;
    p.noAttackAt = null;
  }`,
  'снятие запрета в конце хода');

/* проверка при атаке */
erep(`    if (p.restrictArmed && p.restrictTarget !== null && picks.target === p.restrictTarget) {
      return { ok: false, text: 'Мирный договор: эту цель бить нельзя до конца хода.' };
    }`,
  `    if (p.restrictArmed && p.restrictTarget !== null && picks.target === p.restrictTarget) {
      return { ok: false, text: 'Мирный договор: эту цель бить нельзя до конца хода.' };
    }

    if (p.noAttackAtArmed && p.noAttackAt !== null && p.noAttackAt !== undefined && picks.target === p.noAttackAt) {
      return { ok: false, text: 'Нельзя атаковать ' + s.players[p.noAttackAt].acc + ' до конца хода.' };
    }`,
  'запрет обычной атаки по конкретному игроку');

/* бот не выбирает запрещённую цель */
erep(`      if (p.restrictArmed && p.restrictTarget !== null && nb[i] === p.restrictTarget) continue;`,
  `      if (p.restrictArmed && p.restrictTarget !== null && nb[i] === p.restrictTarget) continue;
      if (p.noAttackAtArmed && p.noAttackAt !== null && nb[i] === p.noAttackAt) continue;`,
  'бот обходит запрет атаки');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);

/* ================= 2. Карта ================= */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const oldCard = "{ id: 'perehvatchik', name: 'Бортовой перехватчик', cost: 1, target: true, freeAction: true, desc: 'не расходует действие; цель не может атаковать вас обычной атакой', ops: [{ t: 'noAttack', who: 'target' }] },";
const newCard = "{ id: 'perehvatchik', name: 'Бортовой перехватчик', cost: 1, target: true, freeAction: true, desc: 'не расходует действие; цель не может атаковать вас обычной атакой на своём следующем ходу', ops: [{ t: 'noAttackAt', who: 'target' }] },";
if (!c.includes(oldCard)) throw new Error('не найден бортовой перехватчик');
c = c.replace(oldCard, newCard);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: бортовой перехватчик');

/* ================= 3. Описания из операций ================= */
const dp = 'game-lab/tools/desc-from-ops.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');
const ruAnchor = `    case 'scanMark':`;
if (!d.includes("case 'noAttackAt'")) {
  d = d.replace(ruAnchor, `    case 'noAttackAt':
      return 'цель не может обычной атакой бить вас до конца своего следующего хода';
` + ruAnchor);
  fs.writeFileSync(dp, d, 'utf8');
  console.log('RU описание noAttackAt');
}

const ep2 = 'game-lab/tools/en/desc-en.mjs';
let en = fs.readFileSync(ep2, 'utf8').replace(/\r\n/g, '\n');
const enAnchor = `    case 'scanMark':`;
if (!en.includes("case 'noAttackAt'")) {
  en = en.replace(enAnchor, `    case 'noAttackAt':
      return 'the target cannot attack you with a normal attack until the end of its next turn';
` + enAnchor);
  fs.writeFileSync(ep2, en, 'utf8');
  console.log('EN описание noAttackAt');
}

/* ================= 4. Интерфейс ================= */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let an = 0;
function arep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО (интерфейс): ' + label);
  a = a.replace(old, neu);
  an++;
  console.log('ok интерфейс: ' + label);
}

/* состояние в таблице */
arep(`    if (q.noAttack > 0) list.push('запрет обычной атаки' + (q.noAttackBy ? ' — ' + q.noAttackBy : ''));`,
  `    if (q.noAttack > 0) list.push('запрет обычной атаки' + (q.noAttackBy ? ' — ' + q.noAttackBy : ''));
    if (q.noAttackAt !== null && q.noAttackAt !== undefined) list.push('нельзя обычной атакой бить ' + state.players[q.noAttackAt].name);`,
  'строка состояния');

/* выбор цели атаки */
arep(`      var allowedTargets = a.targets.filter(function (t) { return t !== trapBanned; });
      if (!allowedTargets.length) {
        say('Гравитационная ловушка: бить некого, других соседей нет.');
        renderActions();
        return;
      }`,
  `      var attackBan = meTrap && meTrap.noAttackAtArmed && meTrap.noAttackAt !== null && meTrap.noAttackAt !== undefined
        ? meTrap.noAttackAt : -1;
      var allowedTargets = a.targets.filter(function (t) { return t !== trapBanned && t !== attackBan; });
      if (!allowedTargets.length) {
        say(attackBan >= 0 && trapBanned < 0 ? 'Бить некого: других соседей нет.' : 'Гравитационная ловушка: бить некого, других соседей нет.');
        renderActions();
        return;
      }`,
  'фильтр цели атаки');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок интерфейса: ' + an);

/* ================= 5. EN UI и движок ================= */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const uiAdd = {
  'нельзя обычной атакой бить ': 'cannot attack with a normal attack: ',
  'Бить некого: других соседей нет.': 'No one to hit: no other neighbors.'
};
let extraUi = '';
for (const [ru, val] of Object.entries(uiAdd)) {
  if (u.includes("'" + ru + "'")) continue;
  extraUi += "  '" + ru + "': '" + val.replace(/'/g, "\\'") + "',\n";
}
if (extraUi) {
  const lb = u.lastIndexOf('};');
  let head = u.slice(0, lb);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extraUi + u.slice(lb);
  fs.writeFileSync(up, u, 'utf8');
  console.log('EN UI ключи добавлены');
}

const tp = 'game-lab/i18n/en-engine.js';
let t = fs.readFileSync(tp, 'utf8').replace(/\r\n/g, '\n');
const rules = [
  `    [/^(.+) не сможет обычной атакой бить (.+) до конца своего следующего хода\\.$/, '$1 cannot attack $2 with a normal attack until the end of its next turn.'],`,
  `    [/^Нельзя атаковать (.+) до конца хода\\.$/, 'You cannot attack $1 until the end of the turn.'],`
];
let addRules = '';
for (const line of rules) {
  const key = line.split('/^')[1].split('/,')[0];
  if (t.includes(key)) continue;
  addRules += line + '\n';
}
if (addRules) {
  const anchor = `  rules: [`;
  t = t.replace(anchor, anchor + '\n' + addRules);
  fs.writeFileSync(tp, t, 'utf8');
  console.log('правила EN добавлены');
}
