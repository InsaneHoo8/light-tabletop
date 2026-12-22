import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok движок: ' + label);
}

/* 1. Поля игрока */
rep(`    scanBonusUsed: false,
    scanBonusTarget: null,
    lastHitBy: {},`,
  `    scanBonusUsed: false,
    scanBonusTarget: null,
    antiChain: [],
    antiPending: false,
    antiChoicePending: false,
    antiDamage: 0,
    antiArtifacts: false,
    lastHitBy: {},`,
  'поля анти-бутерброда');

/* 2. Помощник подсчёта серии */
rep(`function damage(s, targetIdx, amount, events, opts) {`,
  `function noteAntiHit(s, t, attackerIdx, events) {
  if (attackerIdx === null || attackerIdx === undefined || attackerIdx === t.idx) {
    t.antiChain = [];
    return;
  }
  if (!t.antiChain) t.antiChain = [];
  var ch = t.antiChain;
  if (ch.length >= 2 && ch[0] !== ch[1] && ch[0] !== attackerIdx && ch[1] !== attackerIdx) {
    t.antiChain = [];
    if (!t.antiPending) {
      t.antiPending = true;
      events.push(t.name + ': анти-бутерброд — на следующем ходу можно выбрать бафф.');
    }
  } else {
    ch.push(attackerIdx);
    if (ch.length > 2) ch.shift();
  }
}

function damage(s, targetIdx, amount, events, opts) {`,
  'подсчёт серии ударов');

/* 3. Учитываем удар в цепочку */
rep(`    t.lastHitBy[opts.attacker] = {
      hp: hitHpLost,
      shield: hitShieldLost,
      total: hitShieldLost + hitHpLost,
      broke: hitShieldBroke,
      cards: hitShieldCards
    };
  }
  if (dmg <= 0) return 0;`,
  `    t.lastHitBy[opts.attacker] = {
      hp: hitHpLost,
      shield: hitShieldLost,
      total: hitShieldLost + hitHpLost,
      broke: hitShieldBroke,
      cards: hitShieldCards
    };
  }
  if (hitShieldLost + hitHpLost > 0) {
    if (opts && opts.attacker !== undefined && opts.attacker !== null) noteAntiHit(s, t, opts.attacker, events);
    else t.antiChain = [];
  }
  if (dmg <= 0) return 0;`,
  'учёт урона в серии');

/* 4. Бонус +2 к урону */
rep(`  if (opts && opts.attacker !== undefined && opts.attacker !== null) {
    var atkP = s.players[opts.attacker];
    if (atkP && atkP.buffAll) dmg = dmg + atkP.buffAll;
  }`,
  `  if (opts && opts.attacker !== undefined && opts.attacker !== null) {
    var atkP = s.players[opts.attacker];
    if (atkP && atkP.buffAll) dmg = dmg + atkP.buffAll;
    if (atkP && atkP.antiDamage > 0 && opts.attacker !== targetIdx) {
      dmg = dmg + atkP.antiDamage;
      events.push('Анти-бутерброд: урон +' + atkP.antiDamage + '.');
    }
  }`,
  'бонус +2 к урону');

/* 5. resetTurnStart: серия сбрасывается, ожидающий бафф становится выбором */
rep(`  p.blockNext = 0;
  p.smoke = false;
  if (p.restrictTarget !== null) p.restrictArmed = true;`,
  `  p.blockNext = 0;
  p.smoke = false;
  p.antiChain = [];
  p.antiDamage = 0;
  p.antiArtifacts = false;
  if (p.antiPending) {
    p.antiPending = false;
    p.antiChoicePending = true;
  }
  if (p.restrictTarget !== null) p.restrictArmed = true;`,
  'выбор баффа на старте хода');

/* 6. Конец хода: бонусы на ход сгорают */
rep(`  p.forceAttack = null;
  p.forceNot = null;
  p.scanBonusTarget = null;`,
  `  p.forceAttack = null;
  p.forceNot = null;
  p.scanBonusTarget = null;
  p.antiDamage = 0;
  p.antiArtifacts = false;`,
  'сгорание баффов конца хода');

/* 7. Взятие 2 артефактов */
rep(`    var takeCount = 1;`,
  `    var takeCount = p.antiArtifacts ? 2 : 1;`,
  'взятие двух артефактов');

/* 8. Скидка на артефакты */
rep(`    var payMental = art.world !== p.world ? art.cost : 0;
    if (s.freeArtifacts) payMental = 0;`,
  `    var payMental = art.world !== p.world ? art.cost : 0;
    if (s.freeArtifacts) payMental = 0;
    if (p.antiArtifacts) payMental = Math.max(0, payMental - 2);`,
  'скидка на артефакты при применении');

rep(`    var pay = art.world !== p.world ? art.cost : 0;`,
  `    var pay = art.world !== p.world ? art.cost : 0;
    if (p.antiArtifacts) pay = Math.max(0, pay - 2);`,
  'скидка на артефакты у бота');

/* 9. Обработчик выбора баффа и запрет других действий */
rep(`  if (s.pendingPyanaya && actionId !== 'pyanayaTarget') {
    return { ok: false, text: 'Сначала выберите, кому направить урон.' };
  }`,
  `  if (s.pendingPyanaya && actionId !== 'pyanayaTarget') {
    return { ok: false, text: 'Сначала выберите, кому направить урон.' };
  }

  if (actionId === 'antiChoice') {
    if (!p.antiChoicePending) return { ok: false, text: 'Сейчас нечего выбирать.' };
    var antiPick = Number(picks.choice);
    if (antiPick === 0) {
      p.antiDamage = 2;
      events.push(p.name + ' выбирает анти-бутерброд: +2 к урону на этот ход.');
    } else if (antiPick === 1) {
      p.reduce = Math.max(p.reduce || 0, 2);
      p.reduceTurns = Math.max(p.reduceTurns || 0, 1);
      events.push(p.name + ' выбирает анти-бутерброд: получаемый урон меньше на 2 до следующего хода.');
    } else if (antiPick === 2) {
      p.antiArtifacts = true;
      events.push(p.name + ' выбирает анти-бутерброд: возьмёт 2 артефакта, артефакты дешевле на 2 менталки на этот ход.');
    } else {
      return { ok: false, text: 'Нет такого баффа.' };
    }
    p.antiChoicePending = false;
    s.events = events;
    return { ok: true, text: events.join(' ') };
  }

  if (p.antiChoicePending && actionId !== 'releaseSkip') {
    return { ok: false, text: 'Сначала выберите бафф анти-бутерброда.' };
  }`,
  'выбор баффа анти-бутерброда');

/* 10. Бот выбирает бафф */
rep(`function botMove(s, noise) {
  if (s.phase !== 'main') return null;
  var p = me(s);

  /* бот всегда берёт бесплатный артефакт перед своим действием */`,
  `function chooseAntiBuff(s, p) {
  if (p.style === 'hoarder' || p.style === 'hoarder3' || p.style === 'cycle5') return 2;
  if (p.style === 'aggro') return 0;
  if (p.style === 'caution') return 1;
  if (p.style === 'random') return Math.floor(rand(s) * 3) % 3;
  if (p.hp <= p.maxHp / 2) return 1;
  if (p.noTakeArtifacts === 0 && (s.deck.length || s.oldDiscard.length || s.newDiscard.length)) return 2;
  return 0;
}

function botMove(s, noise) {
  if (s.phase !== 'main') return null;
  var p = me(s);

  if (p.antiChoicePending) {
    return { action: 'antiChoice', picks: { choice: chooseAntiBuff(s, p) }, score: 100 };
  }

  /* бот всегда берёт бесплатный артефакт перед своим действием */`,
  'выбор баффа ботом');

fs.writeFileSync(p, s, 'utf8');
console.log('правок движка: ' + n);
