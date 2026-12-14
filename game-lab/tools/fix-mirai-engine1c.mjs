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

rep(`      case 'mark':
        for (var mk = 0; mk < targets.length; mk++) s.players[targets[mk]].marked = op.heal;
        events.push('Метка контракта на ' + s.players[targets[0]].dat + '.');
        break;`,
  `      case 'mark':
        for (var mk = 0; mk < targets.length; mk++) {
          var markedP = s.players[targets[mk]];
          markedP.marked = op.heal;
          markedP.markOwner = actor.idx;
          markedP.markDelay = 1;
          events.push('Метка контракта на ' + markedP.acc + ': урон по ней лечит на ' + op.heal + '.');
        }
        break;

      case 'auditMark':
        for (var am = 0; am < targets.length; am++) {
          var auditP = s.players[targets[am]];
          auditP.auditBonus = op.n || 2;
          auditP.auditOwner = actor.idx;
          auditP.auditDelay = 1;
          events.push('Аудит: ' + auditP.name + ' получает от ' + actor.gen + ' на ' + (op.n || 2) + ' больше урона.');
        }
        break;

      case 'stealMental': {
        for (var sm = 0; sm < targets.length; sm++) {
          var smTarget = s.players[targets[sm]];
          var smAmount = Math.min(smTarget.mental, op.n || 1);
          if (smAmount <= 0) continue;
          smTarget.mental -= smAmount;
          actor.mental = Math.min(actor.maxMental, actor.mental + smAmount);
          events.push(actor.name + ' забирает ' + smAmount + ' менталки у ' + smTarget.gen + '.');
        }
        break;
      }`,
  'аудит, метка и кража менталки');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
