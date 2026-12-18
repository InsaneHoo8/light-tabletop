import fs from 'node:fs';

/* ================= 1. Движок: запись урона со щитом и восстановление ================= */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function erep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok движок: ' + label);
}

/* helpers перед damage */
erep(`function damage(s, targetIdx, amount, events, opts) {`,
  `function hitRecordOf(rec) {
  if (!rec) return null;
  if (typeof rec === 'number') return { hp: rec, shield: 0, total: rec, broke: false, cards: [] };
  return rec;
}

function hitTotalOf(rec) {
  var hr = hitRecordOf(rec);
  if (!hr) return 0;
  return hr.total !== undefined && hr.total !== null ? hr.total : ((hr.hp || 0) + (hr.shield || 0));
}

/* отмена последнего урона: вернуть здоровье и щит, а если щит был разрушен — и его карту */
function restoreCancelledHit(p, rec) {
  var hr = hitRecordOf(rec) || { hp: 0, shield: 0, total: 0, broke: false, cards: [] };
  var hpBefore = p.hp;
  p.hp = Math.min(p.maxHp, p.hp + (hr.hp || 0));
  var healed = p.hp - hpBefore;
  var shieldAdded = 0;
  var cardBack = false;
  if (hr.shield > 0) {
    var room = Math.max(0, p.shieldCap - p.shield);
    shieldAdded = Math.min(hr.shield, room);
    p.shield += shieldAdded;
    if (hr.broke && hr.cards && hr.cards.length && p.shieldCards.length === 0) {
      p.shieldCards = hr.cards.map(function (c) { return { value: c.value }; });
      cardBack = true;
    }
  }
  return { healed: healed, shield: shieldAdded, card: cardBack };
}

function damage(s, targetIdx, amount, events, opts) {`,
  'хелперы отмены урона');

/* захват щита при уроне */
erep(`  if (!opts.pierce && dmg > 0) {
    if (t.shield > 0) {
      var absorbed = Math.min(t.shield, dmg);
      t.shield -= absorbed;
      dmg -= absorbed;
      events.push(t.name + ': щит поглотил ' + absorbed + (t.shield > 0 ? ', осталось ' + t.shield : ', щит разрушен') + '.');
      if (t.shield <= 0 && t.shieldCards.length) {
        t.shieldCards = [];
        events.push('Щит ' + t.gen + ' разрушен, карта уходит в сброс.');
      }`,
  `  var hitShieldLost = 0;
  var hitShieldBroke = false;
  var hitShieldCards = [];
  if (!opts.pierce && dmg > 0) {
    if (t.shield > 0) {
      var absorbed = Math.min(t.shield, dmg);
      hitShieldLost = absorbed;
      t.shield -= absorbed;
      dmg -= absorbed;
      events.push(t.name + ': щит поглотил ' + absorbed + (t.shield > 0 ? ', осталось ' + t.shield : ', щит разрушен') + '.');
      if (t.shield <= 0) {
        hitShieldBroke = true;
        if (t.shieldCards.length) {
          hitShieldCards = t.shieldCards.slice();
          t.shieldCards = [];
          events.push('Щит ' + t.gen + ' разрушен, карта уходит в сброс.');
        }
      }`,
  'захват потерянного щита');

erep(`  if (dmg <= 0) return 0;

  t.hp -= dmg;`,
  `  var hitHpLost = dmg > 0 ? dmg : 0;
  if (opts && opts.attacker !== undefined && opts.attacker !== null && (hitShieldLost > 0 || hitHpLost > 0)) {
    if (!t.lastHitBy) t.lastHitBy = {};
    t.lastHitBy[opts.attacker] = {
      hp: hitHpLost,
      shield: hitShieldLost,
      total: hitShieldLost + hitHpLost,
      broke: hitShieldBroke,
      cards: hitShieldCards
    };
  }
  if (dmg <= 0) return 0;

  t.hp -= dmg;`,
  'запись последнего урона со щитом');

erep(`  t.lastDamage = dmg;
  t.lastAttacker = opts && opts.attacker !== undefined ? opts.attacker : null;
  if (opts && opts.attacker !== undefined && opts.attacker !== null) {
    if (!t.lastHitBy) t.lastHitBy = {};
    t.lastHitBy[opts.attacker] = dmg;
  }`,
  `  t.lastDamage = dmg;
  t.lastAttacker = opts && opts.attacker !== undefined ? opts.attacker : null;`,
  'убрана старая запись только здоровья');

/* Парирование */
erep(`      case 'undoLastReturn': {
        var parryAtk = ctx && ctx.target !== undefined && ctx.target !== null ? ctx.target : actor.lastAttacker;
        var parryDmg = actor.lastHitBy && parryAtk !== null && parryAtk !== undefined ? (actor.lastHitBy[parryAtk] || 0) : 0;
        if (parryDmg <= 0 || parryAtk === null || parryAtk === undefined) {
          events.push(actor.name + ' нечего парировать.');
          break;
        }
        if (actor.lastHitBy) delete actor.lastHitBy[parryAtk];
        if (actor.lastAttacker === parryAtk) { actor.lastDamage = 0; actor.lastAttacker = null; }
        var parryBefore = actor.hp;
        actor.hp = Math.min(actor.maxHp, actor.hp + parryDmg);
        events.push(actor.name + ' возвращает ' + (actor.hp - parryBefore) + ' здоровья за последний урон.');
        if (s.players[parryAtk] && s.players[parryAtk].alive) {
          events.push('Парирование: урон ' + parryDmg + ' возвращается ' + s.players[parryAtk].dat + '.');
          damage(s, parryAtk, parryDmg, events, { attacker: actor.idx });
        }
        break;
      }`,
  `      case 'undoLastReturn': {
        var parryAtk = ctx && ctx.target !== undefined && ctx.target !== null ? ctx.target : actor.lastAttacker;
        var parryRec = hitRecordOf(actor.lastHitBy && parryAtk !== null && parryAtk !== undefined ? actor.lastHitBy[parryAtk] : null);
        var parryDmg = hitTotalOf(parryRec);
        if (!parryRec || parryDmg <= 0 || parryAtk === null || parryAtk === undefined) {
          events.push(actor.name + ' нечего парировать.');
          break;
        }
        if (actor.lastHitBy) delete actor.lastHitBy[parryAtk];
        if (actor.lastAttacker === parryAtk) { actor.lastDamage = 0; actor.lastAttacker = null; }
        var parryBack = restoreCancelledHit(actor, parryRec);
        if (parryBack.healed > 0) events.push(actor.name + ' возвращает ' + parryBack.healed + ' здоровья за последний урон.');
        if (parryBack.shield > 0) events.push(actor.name + ' восстанавливает ' + parryBack.shield + ' щита' + (parryBack.card ? ' и возвращает карту щита' : '') + '.');
        if (s.players[parryAtk] && s.players[parryAtk].alive) {
          events.push('Парирование: урон ' + parryDmg + ' возвращается ' + s.players[parryAtk].dat + '.');
          damage(s, parryAtk, parryDmg, events, { attacker: actor.idx });
        }
        break;
      }`,
  'парирование: возврат щита');

/* Пьяная траектория */
erep(`      case 'reflectLast': {
        var reflectSrc = ctx && ctx.target !== undefined && ctx.target !== null ? ctx.target : actor.lastAttacker;
        var reflectDmg = actor.lastHitBy && reflectSrc !== null && reflectSrc !== undefined ? (actor.lastHitBy[reflectSrc] || 0) : 0;
        if (reflectDmg <= 0 || reflectSrc === null || reflectSrc === undefined) {
          events.push(actor.name + ' ещё не получал урон.');
          break;
        }
        if (actor.lastHitBy) delete actor.lastHitBy[reflectSrc];
        if (actor.lastAttacker === reflectSrc) { actor.lastDamage = 0; actor.lastAttacker = null; }
        var beforeHeal = actor.hp;
        actor.hp = Math.min(actor.maxHp, actor.hp + reflectDmg);
        events.push(actor.name + ' возвращает ' + (actor.hp - beforeHeal) + ' здоровья за последний урон.');`,
  `      case 'reflectLast': {
        var reflectSrc = ctx && ctx.target !== undefined && ctx.target !== null ? ctx.target : actor.lastAttacker;
        var reflectRec = hitRecordOf(actor.lastHitBy && reflectSrc !== null && reflectSrc !== undefined ? actor.lastHitBy[reflectSrc] : null);
        var reflectDmg = hitTotalOf(reflectRec);
        if (!reflectRec || reflectDmg <= 0 || reflectSrc === null || reflectSrc === undefined) {
          events.push(actor.name + ' ещё не получал урон.');
          break;
        }
        if (actor.lastHitBy) delete actor.lastHitBy[reflectSrc];
        if (actor.lastAttacker === reflectSrc) { actor.lastDamage = 0; actor.lastAttacker = null; }
        var reflectBack = restoreCancelledHit(actor, reflectRec);
        if (reflectBack.healed > 0) events.push(actor.name + ' возвращает ' + reflectBack.healed + ' здоровья за последний урон.');
        if (reflectBack.shield > 0) events.push(actor.name + ' восстанавливает ' + reflectBack.shield + ' щита' + (reflectBack.card ? ' и возвращает карту щита' : '') + '.');`,
  'пьяная траектория: возврат щита');

/* Фазовый сдвиг */
erep(`      case 'cancelLast': {
        var cancelSrc = ctx && ctx.target !== undefined && ctx.target !== null ? ctx.target : null;
        var cancelAmt = actor.lastHitBy && cancelSrc !== null ? (actor.lastHitBy[cancelSrc] || 0) : 0;
        if (cancelAmt <= 0 || cancelSrc === null) {
          events.push(actor.name + ' нечего отменять.');
          break;
        }
        delete actor.lastHitBy[cancelSrc];
        if (actor.lastAttacker === cancelSrc) { actor.lastDamage = 0; actor.lastAttacker = null; }
        var cancelBefore = actor.hp;
        actor.hp = Math.min(actor.maxHp, actor.hp + cancelAmt);
        events.push(actor.name + ' возвращает ' + (actor.hp - cancelBefore) + ' здоровья за последний урон.');
        break;
      }`,
  `      case 'cancelLast': {
        var cancelSrc = ctx && ctx.target !== undefined && ctx.target !== null ? ctx.target : null;
        var cancelRec = hitRecordOf(actor.lastHitBy && cancelSrc !== null ? actor.lastHitBy[cancelSrc] : null);
        var cancelAmt = hitTotalOf(cancelRec);
        if (!cancelRec || cancelAmt <= 0 || cancelSrc === null) {
          events.push(actor.name + ' нечего отменять.');
          break;
        }
        delete actor.lastHitBy[cancelSrc];
        if (actor.lastAttacker === cancelSrc) { actor.lastDamage = 0; actor.lastAttacker = null; }
        var cancelBack = restoreCancelledHit(actor, cancelRec);
        if (cancelBack.healed > 0) events.push(actor.name + ' возвращает ' + cancelBack.healed + ' здоровья за последний урон.');
        if (cancelBack.shield > 0) events.push(actor.name + ' восстанавливает ' + cancelBack.shield + ' щита' + (cancelBack.card ? ' и возвращает карту щита' : '') + '.');
        break;
      }`,
  'фазовый сдвиг: возврат щита');

/* Проверка выбора автора */
erep(`      var hitAmt = p.lastHitBy && picks.target !== undefined && picks.target !== null ? (p.lastHitBy[picks.target] || 0) : 0;`,
  `      var hitAmt = hitTotalOf(p.lastHitBy && picks.target !== undefined && picks.target !== null ? p.lastHitBy[picks.target] : null);`,
  'проверка автора по новой записи');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);

/* ================= 2. Карты ================= */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
function crep(old, neu, label) {
  if (!c.includes(old)) throw new Error('НЕ НАЙДЕНО (карты): ' + label);
  c = c.replace(old, neu);
  console.log('ok карта: ' + label);
}

crep("{ id: 'pyanaya', name: 'Пьяная траектория', cost: 2, reaction: true, manual: true, target: true, reflectLast: true, freeAction: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает, чей последний урон вернуть, восстанавливает столько же здоровья и направляет этот урон в выбранную цель, кроме автора урона', ops: [{ t: 'reflectLast' }] }, ",
  "{ id: 'pyanaya', name: 'Пьяная траектория', cost: 2, reaction: true, manual: true, target: true, reflectLast: true, freeAction: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает, чей последний урон вернуть, восстанавливает здоровье и щит, потраченные этим уроном (и карту щита, если щит был разрушен), и направляет весь урон в выбранную цель, кроме автора урона', ops: [{ t: 'reflectLast' }] }, ",
  'пьяная траектория');

crep("{ id: 'parirovanie', name: 'Парирование рапирой', cost: 1, reaction: true, manual: true, target: true, freeAction: true, undoLastReturn: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и возвращает удар нападающему, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, возвращает его последний урон этому игроку и восстанавливает столько же здоровья', ops: [{ t: 'undoLastReturn' }] }, ",
  "{ id: 'parirovanie', name: 'Парирование рапирой', cost: 1, reaction: true, manual: true, target: true, freeAction: true, undoLastReturn: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и возвращает удар нападающему, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, возвращает ему последний урон целиком, а себе восстанавливает здоровье и щит, потраченные этим уроном (и карту щита, если щит был разрушен)', ops: [{ t: 'undoLastReturn' }] }, ",
  'парирование');

crep("{ id: 'fazovyi', name: 'Фазовый сдвиг', cost: 2, reaction: true, manual: true, target: true, cancelLast: true, freeAction: true, desc: 'не расходует действие; при получении урона срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, и отменяет его последний урон, восстанавливая столько же здоровья', ops: [{ t: 'cancelLast' }] }, ",
  "{ id: 'fazovyi', name: 'Фазовый сдвиг', cost: 2, reaction: true, manual: true, target: true, cancelLast: true, freeAction: true, desc: 'не расходует действие; при получении урона срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, и отменяет его последний урон: восстанавливает здоровье и щит, потраченные этим уроном (и карту щита, если щит был разрушен)', ops: [{ t: 'cancelLast' }] }, ",
  'фазовый сдвиг');

fs.writeFileSync(cp, c, 'utf8');

/* ================= 3. Английские описания реакций ================= */
const ep2 = 'game-lab/i18n/en-cards.js';
let en = fs.readFileSync(ep2, 'utf8').replace(/\r\n/g, '\n');
const enReps = [
  ["    pyanaya: 'when taking lethal damage, cancels it; on your turn you can use it manually: choose whose last damage to you is returned — restore that much health and direct the same damage to a chosen target other than the author.',",
   "    pyanaya: 'when taking lethal damage, cancels it; on your turn you can use it manually: choose whose last hit to cancel — restore the health and shield it took (and the shield card if the shield was broken), then direct the full hit at another chosen target.',"],
  ["    parirovanie: 'when taking lethal damage, cancels it and returns the damage to the attacker; on your turn you can use it manually: choose a player who damaged you, return their last damage to them and restore the same amount of health.',",
   "    parirovanie: 'when taking lethal damage, cancels it and returns the damage to the attacker; on your turn you can use it manually: choose a player who damaged you, return their last hit to them in full, and restore the health and shield it took (and the shield card if the shield was broken).',"],
  ["    fazovyi: 'when taking damage, cancels it; on your turn you can use it manually: choose a player who damaged you and cancel their last damage, restoring the same amount of health.',",
   "    fazovyi: 'when taking damage, cancels it; on your turn you can use it manually: choose a player who damaged you and cancel their last hit, restoring the health and shield it took (and the shield card if the shield was broken).',"]
];
for (const [oldEn, newEn] of enReps) {
  const key = oldEn.trim();
  if (!en.includes(key)) throw new Error('не найдено EN описание: ' + key.slice(0, 50));
  en = en.replace(key, newEn.trim());
}
fs.writeFileSync(ep2, en, 'utf8');
console.log('английские описания реакций обновлены');

/* ================= 4. Английские правила сообщений ================= */
const tp = 'game-lab/i18n/en-engine.js';
let t = fs.readFileSync(tp, 'utf8').replace(/\r\n/g, '\n');
const rules = [
  `    [/^(.+) восстанавливает (\\d+) щита и возвращает карту щита\\.$/, '$1 restores $2 shield and returns the shield card.'],`,
  `    [/^(.+) восстанавливает (\\d+) щита\\.$/, '$1 restores $2 shield.'],`
];
let add = '';
for (const line of rules) {
  const key = line.split('/^')[1].split('/,')[0];
  if (t.includes(key)) continue;
  add += line + '\n';
}
if (add) {
  const anchor = `  rules: [`;
  t = t.replace(anchor, anchor + '\n' + add);
  fs.writeFileSync(tp, t, 'utf8');
  console.log('правила EN добавлены');
}

/* ================= 5. Интерфейс ================= */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
const oldTarget = `      var hitsMode = !!(ab.undoLastReturn || ab.reflectLast || ab.cancelLast);
      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx) return false;
        if (hitsMode) return !!(p.lastHitBy && p.lastHitBy[t.index] > 0);
        return true;
      }).map(function (t) {
        var extra = hitsMode ? ', последний урон ' + p.lastHitBy[t.index] : '';
        return { label: t.label + ', ' + state.players[t.index].hp + ' здоровья' + extra, run: function () { doApply('ability', { ability: index, target: t.index }); } };
      });`;
const newTarget = `      var hitsMode = !!(ab.undoLastReturn || ab.reflectLast || ab.cancelLast);
      var lastHitTotal = function (rec) {
        if (!rec) return 0;
        if (typeof rec === 'number') return rec;
        return rec.total !== undefined && rec.total !== null ? rec.total : ((rec.hp || 0) + (rec.shield || 0));
      };
      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx) return false;
        if (hitsMode) return lastHitTotal(p.lastHitBy && p.lastHitBy[t.index]) > 0;
        return true;
      }).map(function (t) {
        var extra = '';
        if (hitsMode) {
          var rec = p.lastHitBy && p.lastHitBy[t.index];
          var total = lastHitTotal(rec);
          extra = ', последний урон ' + total;
          if (rec && rec.shield > 0) {
            extra += ' (щит ' + rec.shield + (rec.hp > 0 ? ', здоровье ' + rec.hp : '') + ')';
          }
        }
        return { label: t.label + ', ' + state.players[t.index].hp + ' здоровья' + extra, run: function () { doApply('ability', { ability: index, target: t.index }); } };
      });`;
if (!a.includes(oldTarget)) throw new Error('не найден фильтр целей реакций');
a = a.replace(oldTarget, newTarget);
fs.writeFileSync(ap, a, 'utf8');
console.log('интерфейс: подписи последнего урона со щитом');

/* EN UI keys */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const ui = {
  ' (щит ': ' (shield ',
  ', здоровье ': ', health '
};
let extraUi = '';
for (const [ru, val] of Object.entries(ui)) {
  if (u.includes("'" + ru + "'")) continue;
  extraUi += "  '" + ru + "': '" + val + "',\n";
}
if (extraUi) {
  const lb = u.lastIndexOf('};');
  let head = u.slice(0, lb);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extraUi + u.slice(lb);
  fs.writeFileSync(up, u, 'utf8');
  console.log('EN UI ключи добавлены');
}
