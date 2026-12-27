import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

function fresh() {
  const s = E.newGame({ count: 4, seed: 1, chars: ['grog', 'grigori', 'hrom', 'mirai'], humanIdx: -1 });
  E.runBotsPick(s, -1);
  s.turn = 0;
  s.players[0].abilities = [JSON.parse(JSON.stringify(E.abilityById('rev')))];
  s.players[0].mana = 5;
  return s;
}

const s = fresh();
const roar = E.apply(s, 'ability', { ability: 0, target: 1 });
console.log('roar_ok=' + roar.ok);
console.log('turn_after_roar=' + s.turn);
console.log('forced_target=' + s.players[1].forceAttack);
console.log('taunt=' + s.players[1].tauntDamage);

s.players[1].restrictArmed = true;
s.players[1].restrictTarget = 0;
const attack = E.apply(s, 'attack', { target: 0 });
console.log('attack_ok=' + attack.ok);
console.log('attack_text=' + attack.text);
console.log('grog_hp=' + s.players[0].hp + '/' + s.players[0].maxHp);

const s2 = fresh();
E.apply(s2, 'ability', { ability: 0, target: 1 });
// separate control: no roar; make sure taunt is not active
s2.players[1].tauntDamage = 0;
s2.players[1].tauntFrom = null;
s2.players[1].forceAttack = null;
s2.players[1].restrictArmed = true;
s2.players[1].restrictTarget = 0;
const blocked = E.apply(s2, 'attack', { target: 0 });
console.log('control_attack_ok=' + blocked.ok);
console.log('control_text=' + blocked.text);

// Проверка снижения урона на 1: Жюльен бьёт на 3, под рёвом должен нанести 2.
const s3 = E.newGame({ count: 4, seed: 2, chars: ['grog', 'zhulien', 'grigori', 'hrom'], humanIdx: -1 });
E.runBotsPick(s3, -1);
s3.turn = 0;
s3.players[0].abilities = [JSON.parse(JSON.stringify(E.abilityById('rev')))];
s3.players[0].mana = 5;
E.apply(s3, 'ability', { ability: 0, target: 1 });
const hpBefore = s3.players[0].hp;
const dmgAttack = E.apply(s3, 'attack', { target: 0 });
console.log('damage_attack_ok=' + dmgAttack.ok);
console.log('damage_dealt=' + (hpBefore - s3.players[0].hp));
console.log('damage_text=' + dmgAttack.text);
