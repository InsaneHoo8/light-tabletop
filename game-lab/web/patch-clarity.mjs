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

/* 1. боты ходят быстрее */
rep(`      botTimer = setTimeout(botTurn, 700);`, `      botTimer = setTimeout(botTurn, 450);`, 'быстрее первый шаг бота');
rep(`    setTimeout(maybeStep, 600);`, `    setTimeout(maybeStep, 350);`, 'быстрее второй шаг бота');

/* 2. чей ход — проговариваем один раз на смену */
rep(`  var lastSaidAt = 0;`, `  var lastSaidAt = 0;
  var lastTurnSaid = -1;`, 'счётчик объявлений хода');

rep(`    el.turnInfo.textContent = 'Ходит ' + state.players[state.turn].name + '.';
    if (autoBots) {`,
  `    el.turnInfo.textContent = 'Ходит ' + state.players[state.turn].name + '.';
    if (lastTurnSaid !== state.turn) {
      lastTurnSaid = state.turn;
      say('Ходит ' + state.players[state.turn].name + '.');
    }
    if (autoBots) {`,
  'объявление чужого хода');

/* 3. сброс объявления при возврате своего хода */
rep(`      var me = state.players[human];
      say('Ваш ход.`,
  `      var me = state.players[human];
      lastTurnSaid = human;
      say('Ваш ход.`,
  'сброс объявления на своём ходе');

/* 4. при нажатии клавиш в чужой ход объясняем, почему ничего не происходит */
rep(`    if (state.turn !== human) return;`,
  `    if (state.turn !== human) {
      say('Сейчас ходит ' + state.players[state.turn].name + '. Ваш ход будет после него.');
      return;
    }`,
  'объяснение в чужой ход');

/* 5. в подписях действий видно, что тратит ход, а что нет */
rep(`    list.push({ id: 'attack', label: 'Атаковать соседа — ' + p.dmg + ' урона', disabled: nb.length === 0, kind: 'attack', targets: nb });`,
  `    list.push({ id: 'attack', label: 'Атаковать соседа — ' + p.dmg + ' урона (закончит ход)', disabled: nb.length === 0, kind: 'attack', targets: nb });`,
  'подпись атаки');

rep(`    list.push({ id: 'ability', label: 'Способность из руки', disabled: p.abilities.length === 0, kind: 'ability' });`,
  `    list.push({ id: 'ability', label: 'Способность из руки (закончит ход)', disabled: p.abilities.length === 0, kind: 'ability' });`,
  'подпись способности');

rep(`    list.push({ id: 'artifact', label: 'Применить артефакт', disabled: p.hand.length === 0, kind: 'artifact' });`,
  `    list.push({ id: 'artifact', label: 'Применить артефакт (закончит ход)', disabled: p.hand.length === 0, kind: 'artifact' });`,
  'подпись артефакта');

rep(`    list.push({ id: 'exchange', label: 'Обменять артефакт', disabled: p.hand.length === 0, kind: 'exchange' });`,
  `    list.push({ id: 'exchange', label: 'Обменять артефакт (ход останется у вас)', disabled: p.hand.length === 0, kind: 'exchange' });`,
  'подпись обмена');

rep(`    list.push({ id: 'take', label: 'Взять артефакт из колоды', disabled: false, kind: 'take' });`,
  `    list.push({ id: 'take', label: 'Взять артефакт из колоды (закончит ход)', disabled: false, kind: 'take' });`,
  'подпись взятия');

rep(`    list.push({ id: 'pass', label: 'Пропустить ход', disabled: false, kind: 'pass' });`,
  `    list.push({ id: 'pass', label: 'Пропустить ход (закончит ход)', disabled: false, kind: 'pass' });`,
  'подпись пропуска');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
