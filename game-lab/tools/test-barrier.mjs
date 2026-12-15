/* Проверка: фотонный барьер, дедлайн, отзыв, урочные пропуски */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

function fresh() {
  const s = E.newGame({ count: 4, seed: 2101, chars: ['grog', 'hrom', 'lyusya', 'mag'], humanIdx: 0 });
  E.runBotsPick(s, -1);
  return s;
}

/* 1. Барьер */
{
  const s = fresh();
  const p = s.players[0];
  p.hand = ['foton'];
  p.mental = 5;
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'useArtifact', { artifact: 0 });
  console.log('барьер: ' + (r.ok ? r.text.slice(0, 60) : r.text) + ' | ход ' + s.turn + ' (должен остаться 0)');

  const atk = s.players[1];
  atk.dmg = 5;
  s.turn = 1; s.phase = 'main';
  const hpBefore = p.hp;
  const a = E.apply(s, 'attack', { target: 0 });
  console.log('удар 5 по барьеру: ' + (a.ok ? a.text : a.text));
  console.log('  здоровье: ' + hpBefore + ' -> ' + p.hp + ' (должно остаться), барьер ' + p.blockNext);

  s.turn = 1; s.phase = 'main';
  atk.dmg = 2;
  const a2 = E.apply(s, 'attack', { target: 0 });
  console.log('следующий удар 2: здоровье ' + p.hp + ' (должно упасть на 2)');
}

/* 2. Горящий дедлайн */
{
  const s = fresh();
  const p = s.players[0];
  p.hand = ['dedlayn'];
  p.mental = 5;
  s.players[1].hand = ['klinok', 'berserk', 'skaner', 'emp'];
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'useArtifact', { artifact: 0, target: 1 });
  console.log('дедлайн при 4 артефактах: ' + (r.ok ? r.text : r.text));
}

/* 3. Токсичный отзыв без ресурсов */
{
  const s = fresh();
  const p = s.players[0];
  p.hand = ['otzyv'];
  p.mental = 5;
  const t = s.players[1];
  t.mental = 0; t.mana = 0; t.hand = ['klinok', 'berserk', 'skaner'];
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'useArtifact', { artifact: 0, target: 1 });
  console.log('отзыв без ресурсов: ' + (r.ok ? r.text : r.text.slice(0, 120)));
  console.log('  артефактов у цели: ' + t.hand.length + ' (было 3), ход ' + s.turn);
}

/* 4. Урон и пропуск: Иллюзия боли тратит действие */
{
  const s = fresh();
  const p = s.players[0];
  p.abilities = [JSON.parse(JSON.stringify(D.CHARACTERS.find(function (c) { return c.id === 'etkora'; }).abilities.find(function (a) { return a.id === 'boli'; })))];
  p.mana = 8;
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('иллюзия боли: ' + (r.ok ? r.text.slice(0, 80) : r.text) + ' | ход ' + s.turn + ' (должен перейти)');
}
