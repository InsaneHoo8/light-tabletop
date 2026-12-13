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

/* 1. Снижение урона от щита исчезает вместе со щитом */
rep(`  if (op.reduce) actor.reduce = Math.max(actor.reduce, op.reduce);`,
  `  if (op.reduce) {
    actor.reduce = Math.max(actor.reduce, op.reduce);
    actor.reduceFromShield = true;
  }`,
  'пометка «снижение от щита»');

rep(`    reduce: 0,
    reduceTurns: 0,`,
  `    reduce: 0,
    reduceTurns: 0,
    reduceFromShield: false,`,
  'поле reduceFromShield');

rep(`      if (t.shield <= 0 && t.shieldCards.length) {
        t.shieldCards = [];
        events.push('Щит ' + t.gen + ' разрушен, карта уходит в сброс.');
      }`,
  `      if (t.shield <= 0 && t.shieldCards.length) {
        t.shieldCards = [];
        events.push('Щит ' + t.gen + ' разрушен, карта уходит в сброс.');
      }

      if (t.shield <= 0 && t.reduceFromShield) {
        t.reduce = 0;
        t.reduceTurns = 0;
        t.reduceFromShield = false;
        events.push('Снижение урона от щита закончилось.');
      }`,
  'снятие снижения при разрушении щита');

/* 2. Обидчивый рёв: урон во время атаки цели */
rep(`      case 'taunt':
        for (var tt = 0; tt < targets.length; tt++) s.players[targets[tt]].forceAttack = actor.idx;
        damage(s, targets[0], op.n || 3, events, { attacker: actor.idx });
        events.push('Цель обязана ударить в ответ.');
        break;`,
  `      case 'taunt': {
        var tauntBonus = useBuff();
        var tauntDmg = (op.n || 3) + tauntBonus;
        for (var tt = 0; tt < targets.length; tt++) {
          var taunted = s.players[targets[tt]];
          taunted.forceAttack = actor.idx;
          taunted.tauntDamage = tauntDmg;
          taunted.tauntFrom = actor.idx;
          events.push(taunted.name + ' обязан ударить ' + actor.name + ' и получит ' + tauntDmg + ' урона во время удара.');
        }
        break;
      }`,
  'рёв: урон во время атаки');

rep(`    noTakeArtifacts: 0,`, `    noTakeArtifacts: 0,
    tauntDamage: 0,
    tauntFrom: null,`, 'поля рёва');

/* 3. Урон цели после её атаки */
rep(`    events.push(p.name + ' атакует ' + s.players[target].acc + '.');
    p.buff = 0;
    damage(s, target, dmgVal, events, { attacker: p.idx, directed: true });`,
  `    events.push(p.name + ' атакует ' + s.players[target].acc + '.');
    p.buff = 0;
    damage(s, target, dmgVal, events, { attacker: p.idx, directed: true });

    /* рёв: урон прилетает во время удара */
    if (p.tauntDamage > 0) {
      var tauntValue = p.tauntDamage;
      var tauntOwner = p.tauntFrom;
      p.tauntDamage = 0;
      p.tauntFrom = null;
      p.forceAttack = null;
      events.push('Рёв: ' + p.name + ' получает ' + tauntValue + ' урона за удар.');
      damage(s, p.idx, tauntValue, events, { attacker: tauntOwner === null ? undefined : tauntOwner });
    }`,
  'урон рёва при атаке');

/* 4. Сброс рёва в конце хода, если цель так и не ударила */
rep(`  p.forceAttack = null;
  p.forceNot = null;`, `  p.forceAttack = null;
  p.forceNot = null;
  p.tauntDamage = 0;
  p.tauntFrom = null;`, 'сброс рёва в конце хода');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
