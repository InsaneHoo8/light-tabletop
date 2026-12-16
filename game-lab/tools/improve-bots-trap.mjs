import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  resetTurnStart(s.players[s.turn]);

  var startP2 = s.players[s.turn];`;

const neu = `  /* гравитационная ловушка держит соседей до следующего хода её владельца */
  for (var tr = 0; tr < s.players.length; tr++) {
    var qtr = s.players[tr];
    if (qtr.noTargetIdx !== null && qtr.noTargetIdx !== undefined && qtr.noTargetOwner === s.turn) {
      qtr.noTargetIdx = null;
      qtr.noTargetOwner = null;
      events.push('Гравитационная ловушка ослабла: ' + qtr.name + ' снова может наносить урон.');
    }
  }

  resetTurnStart(s.players[s.turn]);

  var startP2 = s.players[s.turn];`;

if (!s.includes(old)) throw new Error('не найдено место снятия ловушки');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('ловушка: снятие на ходу владельца');
