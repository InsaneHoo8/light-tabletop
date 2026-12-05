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

/* не переименовываем игрока: иначе фразы вида «Вы, Мирай атакует» */
rep(`    state.players[human].name = 'Вы, ' + myChar.name;\n`, '', 'имя игрока не меняется');

/* в таблице помечаем свою строку словом «вы» */
rep(`        '<td>' + q.name + '</td>' +`, `        '<td>' + q.name + (q.idx === human ? ' (вы)' : '') + '</td>' +`, 'пометка «вы» в таблице');

/* боты проговаривают свои действия */
rep(`    var res = E.apply(state, mv.action, mv.picks);
    if (res && res.text) addLog(res.text);
    render();
    setTimeout(maybeStep, 500);`,
    `    var res = E.apply(state, mv.action, mv.picks);
    if (res && res.text) {
      addLog(res.text);
      say(res.text);
    }
    render();
    setTimeout(maybeStep, 600);`,
    'боты проговаривают ходы');

/* когда ход возвращается к игроку — сказать об этом */
rep(`    if (state.turn === human) {
      renderActions();
      return;
    }`,
    `    if (state.turn === human) {
      renderActions();
      var me = state.players[human];
      say('Ваш ход. Здоровье ' + me.hp + ' из ' + me.maxHp + ', энергия ' + me.mana + ' из ' + me.maxMana +
        ', щит ' + (me.shield || 0) + '. Действий в руке: способностей ' + me.abilities.length +
        ', артефактов ' + me.hand.length + '.');
      return;
    }`,
    'объявление своего хода');

/* конец боя проговаривается один раз */
rep(`    if (E.isOver(state)) {
      say(E.statusText(state) + ' Клавиша N — новый бой.');
      el.turnInfo.textContent = 'Бой окончен.';
      return;
    }`,
    `    if (E.isOver(state)) {
      if (!saidOver) {
        saidOver = true;
        say(E.statusText(state) + ' Клавиша N — новый бой.');
      }
      el.turnInfo.textContent = 'Бой окончен.';
      return;
    }`,
    'конец боя один раз');

/* флаг конца боя */
rep(`  var autoBots = true;`, `  var autoBots = true;
  var saidOver = false;`, 'флаг конца боя');

/* при старте сбрасываем флаг */
rep(`    step = null;
    say('Бой начался.`, `    step = null;
    saidOver = false;
    say('Бой начался.`, 'сброс флага при старте');

/* после отрисовки действий ставим фокус на первую кнопку */
rep(`      el.actions.appendChild(b);
    });`,
    `      el.actions.appendChild(b);
    });

    var first = el.actions.querySelector('button:not([disabled])');
    if (first) first.focus({ preventScroll: true });`,
    'фокус на первом действии');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
