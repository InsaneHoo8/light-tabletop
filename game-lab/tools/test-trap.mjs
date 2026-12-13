/* Проверка ловушки и кожи в движке */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const s = E.newGame({ count: 4, seed: 152, chars: ['grog', 'hrom', 'lyusya', 'mag'], humanIdx: 0 });
E.runBotsPick(s, -1);

const g = s.players[0];
g.hand = ['gravitaciya'];
g.mental = 10;
s.turn = 0;
s.phase = 'main';

const rt = E.apply(s, 'useArtifact', { artifact: 0 });
console.log('ловушка: ' + (rt.ok ? rt.text : rt.text));

const nb = E.neighbors(s, 0)[0];
const victim = s.players[nb];
console.log('сосед под запретом: ' + victim.name + ', запрет на ' + victim.noTargetIdx);

s.turn = nb;
s.phase = 'main';

console.log('атака по Грогу: ' + JSON.stringify(E.apply(s, 'attack', { target: 0 })));

victim.abilities = [{ id: 'x', name: 'тест', cost: 1, target: true, ops: [{ t: 'dmg', who: 'target', n: 2 }] }];
victim.mana = 5;

console.log('способность по Грогу: ' + JSON.stringify(E.apply(s, 'ability', { ability: 0, target: 0 })));

const other = (nb + 1) % 4;
const res = E.apply(s, 'ability', { ability: 0, target: other });
console.log('способность по другому: ' + JSON.stringify(res));

/* массовая карта тоже не должна задевать владельца */
victim.abilities = [{ id: 'y', name: 'массовая', cost: 1, ops: [{ t: 'dmg', who: 'others', n: 2 }] }];
console.log('массовая карта: ' + JSON.stringify(E.apply(s, 'ability', { ability: 0 })));
