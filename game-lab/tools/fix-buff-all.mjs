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

/* 1. убираем старый штраф Грога: в пассивке его больше нет */
rep(`  /* Грог: при восьми здоровья и меньше получает на единицу больше */
  if (t.charId === 'grog' && t.hp <= 7) {
    dmg = dmg + 1;
  }
`, '', 'штраф Грога убран');

/* 2. прибавка к урону (Кровавая ярость и подобное) действует на любой урон */
rep(`      case 'dmgMissing':
        var ownMissing = Math.max(0, actor.maxHp - actor.hp);
        var ownBonus = Math.floor(ownMissing / op.per);
        for (var m = 0; m < targets.length; m++) {
          damage(s, targets[m], op.base + ownBonus, events, { attacker: actor.idx });
        }
        break;`,
  `      case 'dmgMissing':
        var ownMissing = Math.max(0, actor.maxHp - actor.hp);
        var ownBonus = Math.floor(ownMissing / op.per);
        var buffMissing = takeBuff(actor, events);
        for (var m = 0; m < targets.length; m++) {
          var missVal = op.base + ownBonus + (m === 0 ? buffMissing : 0);
          damage(s, targets[m], missVal, events, { attacker: actor.idx });
        }
        break;`,
  'прибавка к урону по недостающему здоровью');

rep(`      case 'dmgMissingMental':
        for (var mm = 0; mm < targets.length; mm++) {
          var tm = s.players[targets[mm]];
          var lack = Math.max(0, tm.maxMental - tm.mental);
          var val = Math.min(op.max, lack + op.bonus);
          damage(s, targets[mm], val, events, { attacker: actor.idx });
        }
        break;`,
  `      case 'dmgMissingMental':
        var buffMental = takeBuff(actor, events);
        for (var mm = 0; mm < targets.length; mm++) {
          var tm = s.players[targets[mm]];
          var lack = Math.max(0, tm.maxMental - tm.mental);
          var val = Math.min(op.max, lack + op.bonus) + (mm === 0 ? buffMental : 0);
          damage(s, targets[mm], val, events, { attacker: actor.idx });
        }
        break;`,
  'прибавка к урону по менталке');

rep(`      case 'dmgDiff':
        for (var dd = 0; dd < targets.length; dd++) {
          var td = s.players[targets[dd]];
          var diff = td.hp - actor.hp;
          if (diff > 0) damage(s, targets[dd], Math.min(op.max, diff), events, { attacker: actor.idx });
        }
        break;`,
  `      case 'dmgDiff':
        var buffDiff = takeBuff(actor, events);
        for (var dd = 0; dd < targets.length; dd++) {
          var td = s.players[targets[dd]];
          var diff = td.hp - actor.hp;
          if (diff > 0) {
            damage(s, targets[dd], Math.min(op.max, diff) + (dd === 0 ? buffDiff : 0), events, { attacker: actor.idx });
          }
        }
        break;`,
  'прибавка к урону по разнице здоровья');

rep(`      case 'dmgIfArtifacts':
        for (var da = 0; da < targets.length; da++) {
          if (s.players[targets[da]].hand.length >= op.need) damage(s, targets[da], amount, events, { attacker: actor.idx });
        }
        break;`,
  `      case 'dmgIfArtifacts':
        var buffArt = takeBuff(actor, events);
        for (var da = 0; da < targets.length; da++) {
          if (s.players[targets[da]].hand.length >= op.need) {
            damage(s, targets[da], amount + (da === 0 ? buffArt : 0), events, { attacker: actor.idx });
          }
        }
        break;`,
  'прибавка к урону за артефакты');

rep(`      case 'shieldBreaker':
        for (var sb = 0; sb < targets.length; sb++) {`,
  `      case 'shieldBreaker':
        var buffBreaker = takeBuff(actor, events);
        for (var sb = 0; sb < targets.length; sb++) {`,
  'прибавка к пробивающему удару');

rep(`          if (tsb.shield > 0) {
            damage(s, targets[sb], op.through, events, { attacker: actor.idx, pierce: true });
            tsb.shield = Math.max(0, tsb.shield - op.toShield);`,
  `          var breakBonus = sb === 0 ? buffBreaker : 0;
          if (tsb.shield > 0) {
            damage(s, targets[sb], op.through + breakBonus, events, { attacker: actor.idx, pierce: true });
            tsb.shield = Math.max(0, tsb.shield - op.toShield);`,
  'прибавка при щите');

rep(`          } else {
            damage(s, targets[sb], op.plain, events, { attacker: actor.idx });
          }`,
  `          } else {
            damage(s, targets[sb], op.plain + breakBonus, events, { attacker: actor.idx });
          }`,
  'прибавка без щита');

/* 3. помощник: забрать прибавку и сообщить */
rep(`function pileAfterUse(s, p, ab) {`,
  `/* Прибавка к урону одноразовая: забираем её и говорим об этом. */
function takeBuff(actor, events) {
  if (!actor.buff || actor.buff <= 0) return 0;
  var value = actor.buff;
  actor.buff = 0;
  events.push('Прибавка к урону: +' + value + '.');
  return value;
}

function pileAfterUse(s, p, ab) {`,
  'помощник прибавки');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
