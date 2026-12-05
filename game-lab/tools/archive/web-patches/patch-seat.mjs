import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. случайное место за столом: вы не всегда первый */
rep(`    /* выбранный персонаж садится первым, остальные трое выбираются случайно */
    var others = D.CHARACTERS.filter(function (c) { return c.id !== myChar.id; });
    var seed = Math.floor(Math.random() * 1000000);

    var lineup = [myChar.id].concat(shuffleIds(others, seed));
    state = E.newGame({ count: 4, seed: seed, chars: lineup, fairBots: true });
    human = 0;`,
  `    /* место за столом случайное: вы не всегда ходите первым */
    var others = D.CHARACTERS.filter(function (c) { return c.id !== myChar.id; });
    var seed = Math.floor(Math.random() * 1000000);

    var botsLine = shuffleIds(others, seed).slice(0, 3);
    var seat = Math.floor(Math.random() * 4);
    var lineup = botsLine.slice();
    lineup.splice(seat, 0, myChar.id);

    state = E.newGame({ count: 4, seed: seed, chars: lineup, fairBots: true });
    human = seat;`,
  'случайное место за столом');

/* 2. в сохранении запоминаем место */
rep(`          seed: seedUsed,
          chars: charsUsed,
          picks: picks,`,
  `          seed: seedUsed,
          chars: charsUsed,
          seat: human,
          picks: picks,`,
  'место в сохранении');

/* 3. при восстановлении садимся на то же место */
rep(`    state = E.newGame({ count: 4, seed: data.seed, chars: data.chars, fairBots: true });
    human = 0;`,
  `    state = E.newGame({ count: 4, seed: data.seed, chars: data.chars, fairBots: true });
    human = data.seat === undefined ? 0 : data.seat;`,
  'восстановление места');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
