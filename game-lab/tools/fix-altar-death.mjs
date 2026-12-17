import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Помощник: убьёт ли карта самого себя */
rep(`function applyOps(s, actor, ops, ctx, events) {`,
  `/* убьёт ли применение карты самого игрока своим уроном */
function selfDamageWouldKill(p, ops) {
  var hp = p.hp;
  var shield = p.shield || 0;
  var reduce = p.reduce || 0;
  for (var i = 0; i < (ops || []).length; i++) {
    var o = ops[i];
    if (!o || o.t !== 'dmg') continue;
    if (o.who && o.who !== 'self') continue;
    var d = o.n || 0;
    if (!o.pierce) {
      var absorbed = Math.min(shield, d);
      shield -= absorbed;
      d -= absorbed;
    }
    if (d > 0 && reduce > 0) d = Math.max(1, d - reduce);
    if (d > 0) {
      if (d >= hp) return true;
      hp -= d;
    }
  }
  return false;
}

function applyOps(s, actor, ops, ctx, events) {`,
  'проверка смертельного самоурона');

/* 2. Запрет смертельных карт для способностей и артефактов */
rep(`    p.mana -= totalCost;
    p.tax = 0;`,
  `    if (selfDamageWouldKill(p, def.ops)) {
      return { ok: false, text: 'Нельзя применить: это убьёт вас.' };
    }

    p.mana -= totalCost;
    p.tax = 0;`,
  'запрет смертельной способности');

rep(`    p.mental -= payMental;
    p.hand.splice(picks.artifact, 1);`,
  `    if (selfDamageWouldKill(p, art.ops)) {
      return { ok: false, text: 'Нельзя применить: это убьёт вас.' };
    }

    p.mental -= payMental;
    p.hand.splice(picks.artifact, 1);`,
  'запрет смертельного артефакта');

/* 3. Боты не выбирают смертельные карты */
rep(`      var opsAb = def.ops || [];
      var onlyHealAb = opsAb.length && opsAb.every(function (o) { return o.t === 'heal' || o.t === 'shield' || o.t === 'blockNext'; });`,
  `      var opsAb = def.ops || [];
      if (selfDamageWouldKill(p, opsAb)) continue;
      var onlyHealAb = opsAb.length && opsAb.every(function (o) { return o.t === 'heal' || o.t === 'shield' || o.t === 'blockNext'; });`,
  'бот: смертельная способность');

rep(`    var opsArt = art.ops || [];
    var onlyHealArt = opsArt.length && opsArt.every(function (o) { return o.t === 'heal' || o.t === 'shield' || o.t === 'blockNext'; });`,
  `    var opsArt = art.ops || [];
    if (selfDamageWouldKill(p, opsArt)) continue;
    var onlyHealArt = opsArt.length && opsArt.every(function (o) { return o.t === 'heal' || o.t === 'shield' || o.t === 'blockNext'; });`,
  'бот: смертельный артефакт');

/* 4. Смерть обнуляет оставшиеся действия и сразу передаёт ход */
rep(`  /* если карта оставила выбор за игроком, ход не передаём */
  if ((s.pendingDeck && s.pendingDeck.actor === p.idx) ||`,
  `  /* если игрок погиб от собственной карты, оставшиеся действия и ход обнуляются */
  if (!p.alive) {
    if (s.pendingDeck && s.pendingDeck.actor === p.idx) s.pendingDeck = null;
    if (s.pendingChoice && s.pendingChoice.actor === p.idx) s.pendingChoice = null;
    if (s.pendingDiscard && s.pendingDiscard.actor === p.idx) s.pendingDiscard = null;
    if (s.pendingPsyhoz && s.pendingPsyhoz.actor === p.idx) s.pendingPsyhoz = null;
    if (s.pendingAbility && s.pendingAbility.actor === p.idx) s.pendingAbility = null;
    if (s.pendingSkip && s.pendingSkip.idx === p.idx) s.pendingSkip = null;
    p.extraActions = 0;
    p.grantedThisAction = false;
    s.freeActionPending = null;
    s.events = events;
    checkWinner(s);
    if (s.phase === 'over') return { ok: true, text: events.join(' ') };
    endTurn(s, events);
    return { ok: true, text: events.join(' ') };
  }

  /* если карта оставила выбор за игроком, ход не передаём */
  if ((s.pendingDeck && s.pendingDeck.actor === p.idx) ||`,
  'смерть обнуляет ход');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
