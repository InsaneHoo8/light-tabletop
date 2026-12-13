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

/* 1. Уменьшение урона от щита исчезает вместе со щитом */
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

/* 2. Обидчивый рёв: урон наносится во время атаки цели */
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

/* 3. Поля для рёва */
rep(`    noTakeArtifacts: 0,`, `    noTakeArtifacts: 0,
    tauntDamage: 0,
    tauntFrom: null,`, 'поля рёва');

/* 4. Урон цели после её атаки */
rep(`  } else if (actionId === 'restore') {`,
  `  } else if (actionId === 'taunt') {
    return { ok: false, text: 'Неизвестное действие.' };
  } else if (actionId === 'restore') {`,
  'заглушка для порядка');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
