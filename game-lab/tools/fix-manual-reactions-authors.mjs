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

/* 1. Поля игрока */
rep(`    comboNeuroUsed: false,
    alive: true`,
  `    comboNeuroUsed: false,
    lastHitBy: {},
    lastDamage: 0,
    lastAttacker: null,
    alive: true`,
  'поля последнего урона по авторам');

/* 2. Запоминаем последний урон от каждого автора */
rep(`  t.lastDamage = dmg;
  t.lastAttacker = opts && opts.attacker !== undefined ? opts.attacker : null;`,
  `  t.lastDamage = dmg;
  t.lastAttacker = opts && opts.attacker !== undefined ? opts.attacker : null;
  if (opts && opts.attacker !== undefined && opts.attacker !== null) {
    if (!t.lastHitBy) t.lastHitBy = {};
    t.lastHitBy[opts.attacker] = dmg;
  }`,
  'запись удара по авторам');

/* 3. Парирование вручную: выбранный автор, его последний урон */
rep(`      case 'undoLastReturn': {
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
      }`,
  `      case 'undoLastReturn': {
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
  'парирование: выбор автора');

/* 4. Пьяная траектория вручную: автор, лечение, два не-автора */
rep(`      case 'reflectLast': {
        var reflectDmg = actor.lastDamage || 0;
        if (reflectDmg <= 0) {
          events.push(actor.name + ' ещё не получал урон.');
          break;
        }
        var reflectTgt = ctx && ctx.target !== undefined && ctx.target !== null ? ctx.target : null;
        var beforeHeal = actor.hp;
        actor.hp = Math.min(actor.maxHp, actor.hp + reflectDmg);
        events.push(actor.name + ' возвращает ' + (actor.hp - beforeHeal) + ' здоровья за последний урон.');
        actor.lastDamage = 0;
        actor.lastAttacker = null;
        if (reflectTgt !== null) {
          events.push('Пьяная траектория: урон ' + reflectDmg + ' направлен в ' + s.players[reflectTgt].name + '.');
          damage(s, reflectTgt, reflectDmg, events, { attacker: actor.idx, directed: true });
        }
        break;
      }`,
  `      case 'reflectLast': {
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
        events.push(actor.name + ' возвращает ' + (actor.hp - beforeHeal) + ' здоровья за последний урон.');

        /* урон летит двум другим игрокам, кроме автора и самого Бори */
        var bounceTargets = [];
        for (var bi = 0; bi < s.players.length && bounceTargets.length < 2; bi++) {
          if (bi === actor.idx || bi === reflectSrc || !s.players[bi].alive) continue;
          bounceTargets.push(bi);
        }
        for (var bt = 0; bt < bounceTargets.length; bt++) {
          events.push('Пьяная траектория: урон ' + reflectDmg + ' направлен в ' + s.players[bounceTargets[bt]].name + '.');
          damage(s, bounceTargets[bt], reflectDmg, events, { attacker: actor.idx, directed: true });
        }
        break;
      }`,
  'пьяная траектория: автор и два не-автора');

/* 5. Проверка выбора автора */
rep(`    if (ab.undoLastReturn) {
      if (!(p.lastDamage > 0)) return { ok: false, text: 'Нет последнего полученного урона.' };
      if (p.lastAttacker === null || p.lastAttacker === undefined || !s.players[p.lastAttacker] || !s.players[p.lastAttacker].alive) {
        return { ok: false, text: 'Неизвестно, кто нанёс последний урон.' };
      }
    }
    if (ab.reflectLast) {
      if (!(p.lastDamage > 0)) return { ok: false, text: 'У Бори пока нет последнего полученного урона.' };
      if (p.lastAttacker !== null && p.lastAttacker !== undefined && picks.target === p.lastAttacker) {
        return { ok: false, text: 'Нельзя направить удар в того, кто нанёс последний урон.' };
      }
    }`,
  `    if (ab.undoLastReturn || ab.reflectLast) {
      var hitAmt = p.lastHitBy && picks.target !== undefined && picks.target !== null ? (p.lastHitBy[picks.target] || 0) : 0;
      if (!(hitAmt > 0) || !s.players[picks.target] || !s.players[picks.target].alive) {
        return { ok: false, text: 'Этот игрок не наносил вам урона или уже выбыл.' };
      }
    }`,
  'проверка автора последнего урона');

fs.writeFileSync(p, s, 'utf8');
console.log('правок движка: ' + n);
