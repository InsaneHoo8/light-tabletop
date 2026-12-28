import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

function afterFreeUse(charId, abilityId, targetIdx) {
  const others = ['grog', 'hrom', 'mirai', 'grigori', 'heil'].filter(id => id !== charId).slice(0, 3);
  const s = E.newGame({ count: 4, seed: 41, chars: [charId, ...others], humanIdx: -1 });
  E.runBotsPick(s, -1);
  s.turn = 0;
  s.players[0].abilities = [JSON.parse(JSON.stringify(E.abilityById(abilityId)))];
  s.players[0].mana = 5;
  const r = E.apply(s, 'ability', { ability: 0, target: targetIdx });
  if (!r.ok) throw new Error(abilityId + ': ' + r.text);
  const end = E.apply(s, 'pass', {});
  if (!end.ok) throw new Error('pass: ' + end.text);
  return s;
}

let s = afterFreeUse('grigori', 'mirny', 1);
console.log('mirny_turn=' + s.turn + ' noAttack=' + s.players[1].noAttack + ' noAttackAt=' + s.players[1].noAttackAt + ' armed=' + s.players[1].noAttackAtArmed);
let r = E.apply(s, 'attack', { target: 0 });
console.log('mirny_attack_grigori=' + r.ok + ' ' + r.text);
r = E.apply(s, 'attack', { target: 2 });
console.log('mirny_attack_other=' + r.ok + ' ' + r.text);

s = afterFreeUse('heil', 'perehvatchik', 1);
console.log('heil_turn=' + s.turn + ' noAttack=' + s.players[1].noAttack + ' noAttackAt=' + s.players[1].noAttackAt + ' armed=' + s.players[1].noAttackAtArmed);
r = E.apply(s, 'attack', { target: 0 });
console.log('heil_attack_heil=' + r.ok + ' ' + r.text);
r = E.apply(s, 'attack', { target: 2 });
console.log('heil_attack_other=' + r.ok + ' ' + r.text);
