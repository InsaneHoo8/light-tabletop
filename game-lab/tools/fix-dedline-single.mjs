import fs from 'node:fs';

/* 1. Движок: один удар с бонусом за артефакты */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const anchor = `      case 'dmgIfArtifacts':`;

const newCase = `      case 'dmgBonusArtifacts':
        /* базовый урон плюс надбавка, если у цели достаточно артефактов */
        var buffArtBonus = takeBuff(actor, events);
        for (var dba = 0; dba < targets.length; dba++) {
          var dbaT = s.players[targets[dba]];
          var dbaBonus = dbaT.hand.length >= op.need ? op.bonus : 0;
          events.push(dbaT.name + ': артефактов ' + dbaT.hand.length + ', урон ' + (op.base + dbaBonus) + '.');
          damage(s, targets[dba], op.base + dbaBonus + buffArtBonus, events, { attacker: actor.idx });
        }
        break;

      case 'dmgIfArtifacts':`;

if (!e.includes(anchor)) throw new Error('не найдена операция урона по артефактам');
e = e.replace(anchor, newCase);
fs.writeFileSync(ep, e, 'utf8');
console.log('движок: новый расчёт урона с бонусом');

/* 2. Карта переходит на новый расчёт */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

const oldCard = "[{ t: 'dmg', who: 'target', n: 3 }, { t: 'dmgIfArtifacts', who: 'target', n: 2, need: 2 }]";
const newCard = "[{ t: 'dmgBonusArtifacts', who: 'target', base: 3, bonus: 2, need: 2 }]";

if (!c.includes(oldCard)) throw new Error('не найдены эффекты дедлайна');
c = c.replace(oldCard, newCard);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: один эффект с бонусом');
