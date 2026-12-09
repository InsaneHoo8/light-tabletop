import fs from 'node:fs';

/* 1. Движок: dmgIfArtifacts теперь добавка к урону, а не весь урон */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const oldCase = `      case 'dmgIfArtifacts':
        var buffArt = takeBuff(actor, events);
        for (var da = 0; da < targets.length; da++) {
          var daTarget = s.players[targets[da]];
          if (daTarget.hand.length >= op.need) {
            damage(s, targets[da], amount + buffArt, events, { attacker: actor.idx });
          } else {
            events.push(daTarget.name + ': артефактов ' + daTarget.hand.length + ' из нужных ' + op.need + ', урона нет.');
          }
        }
        break;`;

const newCase = `      case 'dmgIfArtifacts':
        /* добавляет урон, если у цели достаточно артефактов */
        var buffArt = takeBuff(actor, events);
        for (var da = 0; da < targets.length; da++) {
          var daTarget = s.players[targets[da]];
          if (daTarget.hand.length >= op.need) {
            damage(s, targets[da], amount + buffArt, events, { attacker: actor.idx });
            events.push(daTarget.name + ': артефактов ' + daTarget.hand.length + ', урона больше.');
          }
        }
        break;`;

if (!e.includes(oldCase)) throw new Error('не найдена операция урона по артефактам');
e = e.replace(oldCase, newCase);
fs.writeFileSync(ep, e, 'utf8');
console.log('движок: добавка за артефакты');

/* 2. Карта: базовые три урона плюс две за артефакты */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

const oldCard = "art('dedlayn', 'Горящий дедлайн', 'earth404', 2, 'три урона, если у цели два и больше артефактов', [{ t: 'dmgIfArtifacts', who: 'target', n: 3, need: 2 }], { target: true })";
const newCard = "art('dedlayn', 'Горящий дедлайн', 'earth404', 2, 'три урона, а если у цели два артефакта и больше — пять', [{ t: 'dmg', who: 'target', n: 3 }, { t: 'dmgIfArtifacts', who: 'target', n: 2, need: 2 }], { target: true })";

if (!c.includes(oldCard)) throw new Error('не найдена карта дедлайна');
c = c.replace(oldCard, newCard);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: три урона, пять при двух артефактах');
