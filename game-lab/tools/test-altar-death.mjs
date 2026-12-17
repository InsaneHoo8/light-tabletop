import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

/* 1. Алтарь при 5 хп запрещён, при 6 разрешён */
{
  const s = E.newGame({ count: 4, seed: 3601, chars: ['hrom', 'grog', 'mag', 'lyusya'], humanIdx: 0 });
  E.runBotsPick(s, -1);
  const p = s.players[0];
  p.hp = 5; p.hand = ['altar']; p.mental = 9; p.energy = 9; p.mana = 9;
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'useArtifact', { artifact: 0 });
  console.log('алтарь при 5 хп: ' + (r.ok ? r.text.slice(0, 80) : r.text));
  p.hp = 6; p.hand = ['altar']; s.turn = 0; s.phase = 'main';
  const r2 = E.apply(s, 'useArtifact', { artifact: 0 });
  console.log('алтарь при 6 хп: ' + (r2.ok ? 'ок' : r2.text) + ' | хп ' + p.hp + ', доп. действий ' + p.extraActions);
}

/* 2. Смерть от рёва при доп. действиях сразу передаёт ход */
{
  const s = E.newGame({ count: 4, seed: 3602, chars: ['hrom', 'grog', 'mag', 'lyusya'], humanIdx: 0 });
  E.runBotsPick(s, -1);
  const p = s.players[0];
  p.hp = 2; p.extraActions = 3; s.turn = 0; s.phase = 'main';
  const foe = s.players[1];
  foe.tauntDamage = 5; foe.tauntFrom = foe.idx; p.forceAttack = foe.idx;
  const r = E.apply(s, 'attack', { target: foe.idx });
  console.log('атака с рёвом: ' + (r.ok ? r.text.slice(0, 170) : r.text));
  console.log('  жив: ' + p.alive + ', доп. действий ' + p.extraActions + ', ход теперь ' + s.turn + ' (' + s.players[s.turn].name + ')');
}
