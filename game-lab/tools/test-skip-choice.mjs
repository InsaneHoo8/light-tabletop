/* Проверяем сценарий: на человека наложили пропуск, есть карта против пропуска. */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const s = E.newGame({ count: 4, seed: 901, chars: ['grog', 'glyuk', 'mag', 'lyusya'], humanIdx: 0 });
E.runBotsPick(s, -1);

const human = 0;
const grog = s.players[human];
grog.abilities.push({ id: 'test-purge', name: 'Превозмогание боли', cost: 1, ops: [{ t: 'purge' }] });
grog.mana = 5;

/* Глюк применяет заморозку на человека */
const glyuk = s.players[1];
glyuk.abilities = [{ id: 'freeze', name: 'Протокол «Заморозка»', cost: 1, target: true, ops: [{ t: 'skip', who: 'target' }] }];
glyuk.mana = 5;

s.turn = 1;
s.phase = 'main';

const r = E.apply(s, 'ability', { ability: 0, target: human });
console.log('заморозка: ' + r.text);
console.log('ход теперь: ' + s.turn + ' (' + s.players[s.turn].name + ')');
console.log('pendingSkip: ' + JSON.stringify(s.pendingSkip));

if (s.pendingSkip) {
  const use = E.apply(s, 'releaseSkip', { use: true });
  console.log('играем карту: ' + (use.ok ? use.text : use.text));
  console.log('после: ход ' + s.turn + ', пропуск ' + s.players[human].skipNext + ', pendingSkip ' + JSON.stringify(s.pendingSkip));
} else {
  console.log('выбора нет — это и есть баг');
}
