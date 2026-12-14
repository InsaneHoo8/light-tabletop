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

/* 1. Ловушка отменяет рёв, если обидчик ею же защищён */
rep(`          var trapped = s.players[nb[nn]];
          trapped.noTargetIdx = actor.idx;
          events.push(trapped.name + ' не может наносить урон ' + actor.dat + '.');`,
  `          var trapped = s.players[nb[nn]];
          trapped.noTargetIdx = actor.idx;
          if (trapped.tauntDamage > 0 && trapped.forceAttack === actor.idx) {
            trapped.tauntDamage = 0;
            trapped.tauntFrom = null;
            trapped.forceAttack = null;
            events.push('Рёв снят: ' + actor.name + ' под защитой ловушки.');
          }
          events.push(trapped.name + ' не может наносить урон ' + actor.dat + '.');`,
  'ловушка снимает рёв');

/* 2. На старте своего хода рёв не может требовать запрещённой цели */
rep(`  resetTurnStart(s.players[s.turn]);`,
  `  resetTurnStart(s.players[s.turn]);

  var startP2 = s.players[s.turn];
  if (startP2.tauntDamage > 0 && startP2.noTargetIdx !== null && startP2.noTargetIdx !== undefined &&
      startP2.forceAttack === startP2.noTargetIdx) {
    startP2.tauntDamage = 0;
    startP2.tauntFrom = null;
    startP2.forceAttack = null;
    events.push('Рёв снят: обидчика защищает ловушка.');
  }`,
  'рёв снимается при конфликте с ловушкой');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
