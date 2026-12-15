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

/* 1. Запоминаем последний полученный урон Бори */
rep(`  t.hp -= dmg;
  events.push(t.name + ' получает ' + dmg + '. Осталось ' + Math.max(0, t.hp) + ' из ' + t.maxHp + '.');`,
  `  t.hp -= dmg;
  events.push(t.name + ' получает ' + dmg + '. Осталось ' + Math.max(0, t.hp) + ' из ' + t.maxHp + '.');

  if (t.charId === 'borya') {
    t.lastDamage = dmg;
    t.lastAttacker = opts && opts.attacker !== undefined ? opts.attacker : null;
  }`,
  'последний урон Бори');

/* 2. Операция отражения последнего урона */
rep(`      case 'mark':`,
  `      case 'reflectLast': {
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
      }

      case 'mark':`,
  'операция отражения урона');

/* 3. Проверка для Пьяной траектории */
rep(`    if ((def.ops || []).some(function (o) { return o.t === 'skip'; }) && p.skipGivenThisTurn) {`,
  `    if (ab.reflectLast) {
      if (!(p.lastDamage > 0)) return { ok: false, text: 'У Бори пока нет последнего полученного урона.' };
      if (p.lastAttacker !== null && p.lastAttacker !== undefined && picks.target === p.lastAttacker) {
        return { ok: false, text: 'Нельзя направить удар в того, кто нанёс последний урон.' };
      }
    }
    if ((def.ops || []).some(function (o) { return o.t === 'skip'; }) && p.skipGivenThisTurn) {`,
  'проверка отражения');

/* 4. Полная очистка для Аварийной перезагрузки */
rep(`      case 'purge':
        actor.skipNext = 0;
        actor.noAttack = 0;
        actor.noAbilities = 0;
        actor.noArtifacts = 0;
        actor.weakened = 0;
        events.push(actor.name + ' сбрасывает контроль и запреты.');
        break;`,
  `      case 'purge':
        actor.skipNext = 0;
        actor.noAttack = 0;
        actor.noAbilities = 0;
        actor.noArtifacts = 0;
        actor.weakened = 0;
        if (op.all) {
          actor.noTakeArtifacts = 0;
          actor.weakened = 0;
          actor.weakenTurns = 0;
          actor.dot = 0;
          actor.dotStart = false;
          actor.tax = 0;
          actor.forceAttack = null;
          actor.forceNot = null;
          actor.restrictTarget = null;
          actor.restrictArmed = false;
          actor.noTargetIdx = null;
          actor.marked = 0;
          actor.markOwner = null;
          actor.auditBonus = 0;
          actor.auditOwner = null;
          actor.tauntDamage = 0;
          actor.tauntFrom = null;
        }
        events.push(actor.name + ' сбрасывает ' + (op.all ? 'все дебаффы' : 'контроль и запреты') + '.');
        break;`,
  'полная очистка дебаффов');

/* 5. Зачатки полей у Бори */
rep(`    lastDamage: 0,`, `    lastDamage: 0,`, 'проверка поля lastDamage');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
