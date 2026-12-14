/* Доводим до Грога: проверяем, появится ли выбор карты против пропуска. */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

const s = E.newGame({ count: 4, seed: 901, chars: ['grog', 'glyuk', 'mag', 'lyusya'], humanIdx: 0 });
E.runBotsPick(s, -1);

const human = 0;
s.players[human].abilities.push({ id: 'test-purge', name: 'Превозмогание боли', cost: 1, ops: [{ t: 'purge' }], mana: 1 });
s.players[human].mana = 5;

s.players[1].abilities = [{ id: 'freeze', name: 'Протокол «Заморозка»', cost: 1, target: true, ops: [{ t: 'skip', who: 'target' }] }];
s.players[1].mana = 5;

s.turn = 1;
s.phase = 'main';
E.apply(s, 'ability', { ability: 0, target: human });

for (let k = 0; k < 4; k++) {
  const p = s.players[s.turn];
  if (s.turn === human) break;
  s.phase = 'main';
  const r = E.apply(s, 'pass', {});
  console.log(p.name + ': ' + r.text.slice(0, 80) + ' -> ход ' + s.turn);
}

console.log('ход: ' + s.turn + ' (' + s.players[s.turn].name + '), skipNext ' + s.players[human].skipNext);
console.log('pendingSkip: ' + JSON.stringify(s.pendingSkip));

if (s.pendingSkip) {
  const use = E.apply(s, 'releaseSkip', { use: true });
  console.log('карта: ' + (use.ok ? use.text : use.text));
} else {
  console.log('ВЫБОРА НЕТ');
}
