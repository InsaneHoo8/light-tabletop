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

/* 1. Активная карта щита есть только при щите больше нуля */
rep(`function shieldCardsFull(p) {
  var maxCards = p.charId === 'heil' ? 2 : 1;
  return p.shieldCards.length >= maxCards;
}`,
  `function shieldCardsFull(p) {
  var maxCards = p.charId === 'heil' ? 2 : 1;
  return p.shield > 0 && p.shieldCards.length >= maxCards;
}

/* когда щит упал до нуля, снимаем его карты и связанные эффекты */
function clearShieldIfBroken(s, t, events, attackerIdx) {
  if (!t || t.shield > 0) return;
  if (t.shieldCards.length) {
    t.shieldCards = [];
    events.push('Щит ' + t.gen + ' разрушен, карта уходит в сброс.');
  }
  if (t.reduceFromShield) {
    t.reduce = 0;
    t.reduceTurns = 0;
    t.reduceFromShield = false;
    events.push('Снижение урона от щита закончилось.');
  }
  if (t.shieldAllPunish) {
    for (var sp = 0; sp < s.players.length; sp++) {
      var psp = s.players[sp];
      if (!psp.alive) continue;
      psp.mana = Math.max(0, psp.mana - t.shieldAllPunish);
    }
    events.push('Щит разрушен: все теряют по ' + t.shieldAllPunish + ' энергии.');
    t.shieldAllPunish = 0;
  }
  if (t.shieldPunish && attackerIdx !== undefined) {
    s.players[attackerIdx].mana = Math.max(0, s.players[attackerIdx].mana - t.shieldPunish);
    events.push('Щит разрушен: ' + s.players[attackerIdx].name + ' теряет ' + t.shieldPunish + ' энергии.');
    t.shieldPunish = 0;
  }
}`,
  'проверка и очистка щита');

/* 2. Новая карта щита не ставится только при реально действующем щите */
rep(`      case 'shield':
        var shieldVal = amount;`,
  `      case 'shield':
        if (actor.shield <= 0 && actor.shieldCards.length) actor.shieldCards = [];
        var shieldVal = amount;`,
  'очистка старой карты перед новым щитом');

/* 3. Срез щита тараном и исподтишка тоже ломает карту */
rep(`          if (tsb.shield > 0) {
            damage(s, targets[sb], op.through + breakBonus, events, { attacker: actor.idx, pierce: true });
            tsb.shield = Math.max(0, tsb.shield - op.toShield);
            events.push('Щит ' + tsb.gen + ' срезан на ' + op.toShield + '.');
          } else {`,
  `          if (tsb.shield > 0) {
            damage(s, targets[sb], op.through + breakBonus, events, { attacker: actor.idx, pierce: true });
            tsb.shield = Math.max(0, tsb.shield - op.toShield);
            events.push('Щит ' + tsb.gen + ' срезан на ' + op.toShield + '.');
            clearShieldIfBroken(s, tsb, events, actor.idx);
          } else {`,
  'срез щита: очистка при нуле');

rep(`          if (tsd.shield > 0) {
            tsd.shield = Math.max(0, tsd.shield - op.n);
            events.push('Щит ' + tsd.gen + ' уменьшен до ' + tsd.shield + '.');
          }`,
  `          if (tsd.shield > 0) {
            tsd.shield = Math.max(0, tsd.shield - op.n);
            events.push('Щит ' + tsd.gen + ' уменьшен до ' + tsd.shield + '.');
            clearShieldIfBroken(s, tsd, events, actor.idx);
          }`,
  'уменьшение щита: очистка при нуле');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
