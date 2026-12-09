import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      case 'dmgIfArtifacts':
        var buffArt = takeBuff(actor, events);
        for (var da = 0; da < targets.length; da++) {
          if (s.players[targets[da]].hand.length >= op.need) {
            damage(s, targets[da], amount + buffArt, events, { attacker: actor.idx });
          }
        }
        break;`;

const neu = `      case 'dmgIfArtifacts':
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

if (!s.includes(old)) throw new Error('не найдена операция урона по артефактам');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('движок: дедлайн объясняет, почему урона нет');
