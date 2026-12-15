import fs from 'node:fs';

/* ================= ДВИЖОК ================= */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) { console.log('ПРОПУСК: ' + label); return; }
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Последний урон запоминаем у всех */
rep(`  if (t.charId === 'borya') {
    t.lastDamage = dmg;
    t.lastAttacker = opts && opts.attacker !== undefined ? opts.attacker : null;
  }`,
  `  t.lastDamage = dmg;
  t.lastAttacker = opts && opts.attacker !== undefined ? opts.attacker : null;`,
  'последний урон у всех');

/* 2. Проверка ручного парирования */
rep(`    if (ab.reflectLast) {`,
  `    if (ab.undoLastReturn) {
      if (!(p.lastDamage > 0)) return { ok: false, text: 'Нет последнего полученного урона.' };
      if (p.lastAttacker === null || p.lastAttacker === undefined || !s.players[p.lastAttacker] || !s.players[p.lastAttacker].alive) {
        return { ok: false, text: 'Неизвестно, кто нанёс последний урон.' };
      }
    }
    if (ab.reflectLast) {`,
  'проверка ручного парирования');

/* 3. Операция ручного парирования: отменить урон и вернуть автору */
rep(`      case 'reflectLast': {`,
  `      case 'undoLastReturn': {
        var parryDmg = actor.lastDamage || 0;
        var parryAtk = actor.lastAttacker;
        if (parryDmg <= 0 || parryAtk === null || parryAtk === undefined) {
          events.push(actor.name + ' нечего парировать.');
          break;
        }
        var parryBefore = actor.hp;
        actor.hp = Math.min(actor.maxHp, actor.hp + parryDmg);
        actor.lastDamage = 0;
        actor.lastAttacker = null;
        events.push(actor.name + ' отменяет последний урон и возвращает ' + (actor.hp - parryBefore) + ' здоровья.');
        if (s.players[parryAtk] && s.players[parryAtk].alive) {
          events.push('Парирование: урон ' + parryDmg + ' возвращается ' + s.players[parryAtk].dat + '.');
          damage(s, parryAtk, parryDmg, events, { attacker: actor.idx });
        }
        break;
      }

      case 'reflectLast': {`,
  'операция парирования');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок в движке: ' + n);

/* ================= КАРТЫ ================= */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
let m = 0;
function crep(old, neu, label) {
  if (!c.includes(old)) { console.log('ПРОПУСК: ' + label); return; }
  c = c.replace(old, neu);
  m++;
  console.log('ok: ' + label);
}

crep("{ id: 'parirovanie', name: 'Парирование рапирой', cost: 1, reaction: true, freeAction: true, desc: 'не расходует действие; реакция: при смертельном уроне отменяет его и возвращает урон нападающему', ops: [] }",
  "{ id: 'parirovanie', name: 'Парирование рапирой', cost: 1, reaction: true, manual: true, freeAction: true, undoLastReturn: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и возвращает удар нападающему, а в свой ход можно применить вручную: отменяет последний полученный урон и возвращает его автору', ops: [{ t: 'undoLastReturn' }] }",
  'парирование');

crep("{ id: 'pyanaya', name: 'Пьяная траектория', cost: 2, reaction: true, desc: 'реакция: при смертельном уроне отменяет его', ops: [{ t: 'negate' }] }",
  "{ id: 'pyanaya', name: 'Пьяная траектория', cost: 2, reaction: true, manual: true, target: true, reflectLast: true, freeAction: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и отменяет его, а в свой ход можно применить вручную: возвращает здоровье на последний полученный урон и направляет его в выбранную цель, кроме автора урона', ops: [{ t: 'reflectLast' }] }",
  'пьяная траектория');

fs.writeFileSync(cp, c, 'utf8');
console.log('правок в картах: ' + m);
