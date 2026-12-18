import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const s = E.newGame({ count: 4, seed: 4401, chars: ['omnis', 'grog', 'hrom', 'lyusya'], humanIdx: 0 });
E.runBotsPick(s, -1);
const p = s.players[0];
p.abilities = [JSON.parse(JSON.stringify(D.CHARACTERS.find(c => c.id === 'omnis').abilities.find(a => a.id === 'scan')))];
p.mana = 5;
p.mental = 5;
p.dmg = 2;
s.players[1].hp = 25;
s.players[2].hp = 25;
s.turn = 0; s.phase = 'main';

let r = E.apply(s, 'ability', { ability: 0, target: 1 });
console.log('1) скан: ' + (r.ok ? r.text.slice(0, 130) : r.text));
console.log('   ход ' + s.turn + ', скан у цели: ' + s.players[1].scanOwner + ', delay ' + s.players[1].scanDelay);
while (s.turn !== 0 && s.phase === 'main') {
  E.apply(s, 'pass', {});
}
console.log('2) вернулись к Омнису, ход ' + s.turn + ', скан delay ' + s.players[1].scanDelay);
r = E.apply(s, 'attack', { target: 1 });
console.log('   атака 1: ' + (r.ok ? 'да' : r.text));
console.log('   extraActions ' + p.extraActions + ', bonusTarget ' + p.scanBonusTarget + ', ход ' + s.turn + ', scanBonusUsed ' + s.players[1].scanBonusUsed);
r = E.apply(s, 'take', {});
console.log('   взять артефакт под бонусом: ' + JSON.stringify(r));
r = E.apply(s, 'attack', { target: 2 });
console.log('   атака другой цели под бонусом: ' + JSON.stringify(r));
r = E.apply(s, 'attack', { target: 1 });
console.log('   атака 2 по цели: ' + (r.ok ? 'да' : r.text));
console.log('   после второй: ход ' + s.turn + ', extraActions ' + p.extraActions + ', скан у цели ' + s.players[1].scanOwner);
