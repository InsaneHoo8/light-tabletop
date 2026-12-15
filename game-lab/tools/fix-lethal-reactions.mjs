import fs from 'node:fs';

const ep = 'game-lab/arena/engine.js';
let s = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) { console.log('ПРОПУСК: ' + label); return; }
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Проверка «урон смертелен» */
rep(`function tryReaction(s, victimIdx, amount, events, opts) {`,
  `/* убьёт ли этот урон: с учётом щита и снижения урона */
function wouldBeLethal(v, amount, opts) {
  var dmg = amount;
  if (!opts || !opts.pierce) dmg = Math.max(0, dmg - (v.shield || 0));
  if (dmg > 0 && v.reduce > 0) dmg = Math.max(1, dmg - v.reduce);
  return dmg >= v.hp;
}

function tryReaction(s, victimIdx, amount, events, opts) {`,
  'проверка смертельности');

/* 2. Парирование и Пьяная траектория — только на смертельный урон */
rep(`    if (ab.id === 'parashyut' && v.hp > 10) continue;
    if (ab.id === 'pyanaya' && opts.directed === false) continue;
    if (ab.id === 'parirovanie' && opts.directed === false) continue;`,
  `    if (ab.id === 'parashyut' && v.hp > 10) continue;
    if (ab.id === 'pyanaya' && opts.directed === false) continue;
    if (ab.id === 'parirovanie' && opts.directed === false) continue;

    /* эти две срабатывают только тогда, когда урон смертелен */
    if ((ab.id === 'parirovanie' || ab.id === 'pyanaya') && !wouldBeLethal(v, amount, opts)) continue;`,
  'только смертельный урон');

/* 3. Пьяная траектория: отменяет смертельный урон */
rep(`    if (ab.id === 'pyanaya') {
      var sides = neighbors(s, opts.attacker !== undefined ? opts.attacker : v.idx);
      var redirectTo = sides.length ? sides[0] : null;
      if (redirectTo !== null && redirectTo !== undefined) {
        events.push('Пьяная траектория: урон уходит в соседа атакующего.');
        damage(s, redirectTo, amount, events, { pierce: true });
        return 0;
      }
    }`,
  `    if (ab.id === 'pyanaya') {
      events.push('Пьяная траектория: смертельный урон отменён.');
      return 0;
    }`,
  'пьяная траектория отменяет');

fs.writeFileSync(ep, s, 'utf8');
console.log('правок: ' + n);

/* Карты */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
let m = 0;
function crep(old, neu, label) {
  if (!c.includes(old)) { console.log('ПРОПУСК: ' + label); return; }
  c = c.replace(old, neu);
  m++;
  console.log('ok: ' + label);
}

crep("{ id: 'parirovanie', name: 'Парирование рапирой', cost: 1, reaction: true, freeAction: true, desc: 'не расходует действие; реакция: отменяет последний полученный урон и возвращает его нападающему', ops: [] }",
  "{ id: 'parirovanie', name: 'Парирование рапирой', cost: 1, reaction: true, freeAction: true, desc: 'не расходует действие; реакция: при смертельном уроне отменяет его и возвращает урон нападающему', ops: [] }",
  'парирование');

crep("{ id: 'pyanaya', name: 'Пьяная траектория', cost: 2, target: true, reflectLast: true, desc: 'возвращает здоровье на величину последнего полученного урона и направляет этот урон в выбранную цель, кроме автора урона', ops: [{ t: 'reflectLast' }] }",
  "{ id: 'pyanaya', name: 'Пьяная траектория', cost: 2, reaction: true, desc: 'реакция: при смертельном уроне отменяет его', ops: [{ t: 'negate' }] }",
  'пьяная траектория');

fs.writeFileSync(cp, c, 'utf8');
console.log('правок в картах: ' + m);
