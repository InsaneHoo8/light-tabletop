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

/* 1. Убираем запись «Круг N...» в конце render(), она перебивала состояние хода */
rep(`    renderBuffs();
    renderPools();

    el.turnInfo.textContent = 'Круг ' + state.round + '. Способностей в руке: ' +
      p.abilities.length + ', артефактов: ' + p.hand.length + '.';
  }`,
  `    renderBuffs();
    renderPools();
  }`,
  'убрана запись круга в состояние хода');

/* 2. В maybeStep тот же текст, что и в renderActions */
rep(`    el.turnInfo.textContent = orderText() + 'Ходит ' + state.players[state.turn].name + '.';`,
  `    el.turnInfo.textContent = 'Сейчас ходит ' + state.players[state.turn].name + '. Ваш ход будет после него.';`,
  'ход другого игрока в maybeStep');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
