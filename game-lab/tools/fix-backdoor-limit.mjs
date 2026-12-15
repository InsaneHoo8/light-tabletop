import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      case 'returnAbility':
        for (var ra = 0; ra < op.n; ra++) {
          if (!actor.oldDiscard.length) break;
          var back = actor.oldDiscard.pop();
          actor.abilities.push(back);
          events.push(actor.name + ' возвращает способность «' + back.name + '» в руку.');
        }
        break;`;

const neu = `      case 'returnAbility':
        for (var ra = 0; ra < op.n; ra++) {
          if (!actor.oldDiscard.length) break;
          if (actor.abilities.length >= actor.handLimit) {
            events.push('Рука заполнена: способности сверх лимита не возвращаются.');
            break;
          }
          var back = actor.oldDiscard.pop();
          actor.abilities.push(back);
          events.push(actor.name + ' возвращает способность «' + back.name + '» в руку.');
        }
        break;`;

if (!s.includes(old)) throw new Error('не найдена операция возврата способностей');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('бэкдор не превышает лимит руки');
