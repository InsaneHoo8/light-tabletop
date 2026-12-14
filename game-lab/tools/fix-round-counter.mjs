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

/* 1. Круг считается по возврату очереди, а не по нулевому месту */
rep(`  s.turn = nextAlive(s, s.turn);

  /* щит держится до разрушения, снижение урона живёт ограниченное число ходов */`,
  `  var prevSeat = s.turn;
  s.turn = nextAlive(s, s.turn);
  if (s.turn <= prevSeat) s.round++;

  /* щит держится до разрушения, снижение урона живёт ограниченное число ходов */`,
  'круг по возврату очереди');

rep(`  s.round = Math.floor(s.turnsTaken ? 0 : 0) + s.round;
  var cur = s.players[s.turn];
  if (s.turn === 0) s.round++;`, `  var cur = s.players[s.turn];`, 'старый счёт круга убран');

/* 2. Пропуск хода тоже двигает круг */
rep(`      s.turn = nextAlive(s, s.turn);
      resetTurnStart(s.players[s.turn]);`,
  `      var prevSkipSeat = s.turn;
      s.turn = nextAlive(s, s.turn);
      if (s.turn <= prevSkipSeat) s.round++;
      resetTurnStart(s.players[s.turn]);`,
  'круг при пропуске');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
