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

/* 1. Жертву выбирает игрок, если она передана */
rep(`      case 'puppet':
        var victim = pickWeakest(s, actor.idx, targets[0]);`,
  `      case 'puppet':
        var victim = (ctx.victim !== undefined && ctx.victim !== null)
          ? ctx.victim
          : pickWeakest(s, actor.idx, targets[0]);`,
  'жертва из выбора');

/* 2. В дуэли первый режим заменяется на урон и кражу */
rep(`    var needT = needsTarget(def);
    if (needT && (picks.target === undefined || picks.target === null)) return { ok: false, text: 'Нужна цель.' };`,
  `    var needT = needsTarget(def);
    if (needT && (picks.target === undefined || picks.target === null)) return { ok: false, text: 'Нужна цель.' };

    /* «цель бьёт любого»: если бить некого (дуэль), срабатывает второй вариант */
    var hasPuppet = (def.ops || []).some(function (o) { return o.t === 'puppet'; });
    if (hasPuppet) {
      var possibleVictims = s.players.filter(function (q) {
        return q.alive && q.idx !== p.idx && q.idx !== picks.target;
      });
      if (!possibleVictims.length && ab.modes && ab.modes.length > 1) {
        def = ab.modes[1];
        events.push('Бить некого: срабатывает вариант с уроном и кражей.');
      }
    }`,
  'дуэль: замена режима');

/* 3. Проверка выбора жертвы для способности с меткой choosePuppet */
rep(`    if (p.mana < totalCost) return { ok: false, text: 'Не хватает энергии: нужно ' + totalCost + ', есть ' + p.mana + '.' };`,
  `    if (p.mana < totalCost) return { ok: false, text: 'Не хватает энергии: нужно ' + totalCost + ', есть ' + p.mana + '.' };

    if (ab.choosePuppet && s.humanIdx === p.idx) {
      var victimsForChoice = s.players.filter(function (q) {
        return q.alive && q.idx !== p.idx && q.idx !== picks.target;
      });
      if (victimsForChoice.length && !(picks.victim !== undefined && picks.victim !== null)) {
        return { ok: false, text: 'Выберите, кого бьёт цель.' };
      }
    }`,
  'требование выбора жертвы');

/* 4. Передаём жертву в эффекты */
rep(`      applyOps(s, p, def.ops, {
        target: needT ? picks.target : null,
        discardIndex: discardForChoice === null ? undefined : discardForChoice
      }, events);`,
  `      applyOps(s, p, def.ops, {
        target: needT ? picks.target : null,
        victim: picks.victim === undefined ? null : picks.victim,
        discardIndex: discardForChoice === null ? undefined : discardForChoice
      }, events);`,
  'передача жертвы');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
