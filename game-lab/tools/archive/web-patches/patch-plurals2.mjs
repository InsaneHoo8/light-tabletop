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

rep(`          label: state.players[t].name + ', ' + side + ', ' + state.players[t].hp + ' здоровья из ' + state.players[t].maxHp,`,
  `          label: state.players[t].name + ', ' + side + ', ' + state.players[t].hp + ' ' + healthWord(state.players[t].hp) + ' из ' + state.players[t].maxHp,`,
  'цель атаки: здоровье');

rep(`    el.turnInfo.textContent = 'Круг ' + state.round + '. Ходов в вашей руке: ' +
      p.abilities.length + ', артефактов: ' + p.hand.length + '.';`,
  `    el.turnInfo.textContent = 'Круг ' + state.round + '. Способностей в руке: ' +
      p.abilities.length + ', артефактов: ' + p.hand.length + '.';`,
  'формулировка строки хода');

rep(`    el.turnInfo.textContent = 'Ходит ' + state.players[state.turn].name + '.';
    if (lastTurnSaid !== state.turn) {`,
  `    step = null;
    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = '';
    el.turnInfo.textContent = 'Ходит ' + state.players[state.turn].name + '.';
    if (lastTurnSaid !== state.turn) {`,
  'чужой ход: очистка выбора');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
