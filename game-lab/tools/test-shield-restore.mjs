import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

function setup(charId, abilityId) {
  const s = E.newGame({ count: 4, seed: 4501, chars: [charId, 'grog', 'hrom', 'lyusya'], humanIdx: 0 });
  E.runBotsPick(s, -1);
  const p = s.players[0];
  p.abilities = [JSON.parse(JSON.stringify(D.CHARACTERS.find(c => c.id === charId).abilities.find(a => a.id === abilityId)))];
  p.mana = 9;
  p.mental = 5;
  s.players[1].dmg = 5;
  s.players[1].hp = 25;
  p.hp = 20;
  p.shield = 4;
  p.shieldCards = [{ value: 4 }];
  p.shieldCap = p.shieldCap || 5;
  s.turn = 1; s.phase = 'main';
  E.apply(s, 'attack', { target: 0 });
  return { s, p };
}

/* 1. Парирование: 4 щита съели 4 из 5, 1 в здоровье */
{
  const { s, p } = setup('zhulien', 'parirovanie');
  console.log('Парирование до: хп', p.hp, 'щит', p.shield, 'карта', JSON.stringify(p.shieldCards), 'запись', JSON.stringify(p.lastHitBy));
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('  ' + (r.ok ? r.text.slice(0, 260) : r.text));
  console.log('  после: хп', p.hp, 'щит', p.shield, 'карта', JSON.stringify(p.shieldCards), 'Грог', s.players[1].hp);
}

/* 2. Пьяная траектория: 4 щита + 1 хп, перенаправляем 5 */
{
  const { s, p } = setup('borya', 'pyanaya');
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('Траектория: ' + (r.ok ? r.text.slice(0, 180) : r.text));
  console.log('  pending', JSON.stringify(s.pendingPyanaya), '| хп', p.hp, 'щит', p.shield, 'карта', JSON.stringify(p.shieldCards));
  if (s.pendingPyanaya) {
    const r2 = E.apply(s, 'pyanayaTarget', { target: 2 });
    console.log('  цель 2: ' + (r2.ok ? r2.text.slice(0, 220) : r2.text));
  }
}

/* 3. Фазовый сдвиг: 4 щита + 1 хп, без урона в ответ */
{
  const s = E.newGame({ count: 4, seed: 4507, chars: ['omnis', 'grog', 'hrom', 'lyusya'], humanIdx: 0 });
  E.runBotsPick(s, -1);
  const p = s.players[0];
  p.abilities = []; /* чтобы автоматическая реакция не сработала на тестовый удар */
  p.mana = 9; p.mental = 5; p.hp = 20; p.shield = 4; p.shieldCards = [{ value: 4 }];
  s.players[1].dmg = 5;
  s.turn = 1; s.phase = 'main';
  E.apply(s, 'attack', { target: 0 });
  p.abilities = [JSON.parse(JSON.stringify(D.CHARACTERS.find(c => c.id === 'omnis').abilities.find(a => a.id === 'fazovyi')))];
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('Фазовый сдвиг: ' + (r.ok ? r.text.slice(0, 220) : r.text));
  console.log('  после: хп', p.hp, 'щит', p.shield, 'карта', JSON.stringify(p.shieldCards), 'Грог', s.players[1].hp);
}

/* 4. Щит 3, урон 3: только щит */
{
  const { s, p } = setup('zhulien', 'parirovanie');
  s.players[1].dmg = 3;
  /* пересоздаём чистый бой с щитом 3 */
  const s2 = E.newGame({ count: 4, seed: 4502, chars: ['zhulien', 'grog', 'hrom', 'lyusya'], humanIdx: 0 });
  E.runBotsPick(s2, -1);
  const p2 = s2.players[0];
  p2.abilities = [JSON.parse(JSON.stringify(D.CHARACTERS.find(c => c.id === 'zhulien').abilities.find(a => a.id === 'parirovanie')))];
  p2.mana = 9; p2.hp = 20; p2.shield = 3; p2.shieldCards = [{ value: 3 }];
  s2.players[1].dmg = 3;
  s2.turn = 1; s2.phase = 'main';
  E.apply(s2, 'attack', { target: 0 });
  console.log('Щит 3 / урон 3: запись', JSON.stringify(p2.lastHitBy));
  s2.turn = 0; s2.phase = 'main';
  const r = E.apply(s2, 'ability', { ability: 0, target: 1 });
  console.log('  ' + (r.ok ? r.text.slice(0, 250) : r.text));
  console.log('  после: хп', p2.hp, 'щит', p2.shield, 'карта', JSON.stringify(p2.shieldCards), 'Грог', s2.players[1].hp);
}

/* 5. Частичное поглощение без разрушения, затем новое попадание: запись не должна давать старый щит */
{
  const s = E.newGame({ count: 4, seed: 4503, chars: ['zhulien', 'grog', 'hrom', 'lyusya'], humanIdx: 0 });
  E.runBotsPick(s, -1);
  const p = s.players[0];
  p.abilities = [JSON.parse(JSON.stringify(D.CHARACTERS.find(c => c.id === 'zhulien').abilities.find(a => a.id === 'parirovanie')))];
  p.mana = 9; p.hp = 20; p.shield = 5; p.shieldCards = [{ value: 5 }];
  s.players[1].dmg = 2;
  s.turn = 1; s.phase = 'main';
  E.apply(s, 'attack', { target: 0 });
  console.log('Частичное поглощение: запись', JSON.stringify(p.lastHitBy), 'щит', p.shield);
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('  парирование: ' + (r.ok ? r.text.slice(0, 200) : r.text));
  console.log('  после: хп', p.hp, 'щит', p.shield, 'карта', JSON.stringify(p.shieldCards), 'Грог', s.players[1].hp);
}
