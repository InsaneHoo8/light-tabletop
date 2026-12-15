import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

function fresh(chars) {
  const s = E.newGame({ count: 4, seed: 2401, chars: chars, humanIdx: 0 });
  E.runBotsPick(s, -1);
  return s;
}
const ab = function (charId, id) {
  return JSON.parse(JSON.stringify(D.CHARACTERS.find(function (c) { return c.id === charId; }).abilities.find(function (a) { return a.id === id; })));
};

/* 1. Мутация на себя: наносит и получает на 2 меньше, спадает после круга */
{
  const s = fresh(['mag', 'grog', 'hrom', 'lyusya']);
  const p = s.players[0];
  p.abilities = [ab('mag', 'mutaciya')];
  p.mana = 8; p.hp = 26;
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, mode: 0 });
  console.log('мутация на себя: ' + (r.ok ? r.text.slice(0, 70) : r.text) + ' | ход ' + s.turn + ', mutated ' + p.mutated);
  s.players[1].dmg = 3;
  s.turn = 1; s.phase = 'main';
  const before = p.hp;
  E.apply(s, 'attack', { target: 0 });
  console.log('  урон 3 по мутированному: ' + (before - p.hp) + ' (ожидали 1)');
}

/* 2. Дымовая шашка: атака и способность не достают, артефакт достаёт */
{
  const s = fresh(['zhulien', 'grog', 'hrom', 'lyusya']);
  const p = s.players[0];
  p.abilities = [ab('zhulien', 'dymovaya')];
  p.mana = 8;
  s.turn = 0; s.phase = 'main';
  E.apply(s, 'ability', { ability: 0 });
  console.log('шашка: smoke=' + p.smoke + ', ход ' + s.turn);

  s.turn = 1; s.phase = 'main';
  const hpBefore = p.hp;
  E.apply(s, 'attack', { target: 0 });
  console.log('  атака по шашке: ' + (hpBefore - p.hp) + ' (ожидали 0)');

  s.turn = 1; s.phase = 'main';
  s.players[1].hand = ['klinok'];
  s.players[1].mental = 5;
  E.apply(s, 'useArtifact', { artifact: 0, target: 0 });
  console.log('  артефакт по шашке: ' + (hpBefore - p.hp) + ' (ожидали 4)');
}

/* 3. Жюльен: кража с уроном */
{
  const s = fresh(['zhulien', 'grog', 'hrom', 'lyusya']);
  const p = s.players[0];
  s.players[1].hand = ['klinok', 'berserk'];
  s.players[1].dmg = 2;
  s.turn = 0; s.phase = 'main';
  const hp = s.players[1].hp;
  const r = E.apply(s, 'attack', { target: 1, steal: true });
  console.log('жюльен кража: ' + (r.ok ? r.text.slice(0, 100) : r.text));
  console.log('  урон ' + (hp - s.players[1].hp) + ' (ожидали 1), украдено ' + p.hand.length);
}

/* 4. Подмена карманов: выбор своего артефакта */
{
  const s = fresh(['zhulien', 'grog', 'hrom', 'lyusya']);
  const p = s.players[0];
  p.abilities = [ab('zhulien', 'podmena')];
  p.mana = 5;
  p.hand = ['klinok', 'berserk'];
  s.players[1].hand = ['skaner', 'emp', 'foton'];
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('подмена карманов: ' + (r.ok ? r.text.slice(0, 70) : r.text));
  console.log('  ожидание выбора: ' + !!s.pendingDiscard + ', take ' + (s.pendingDiscard && s.pendingDiscard.take));
  const r2 = E.apply(s, 'castChoice', { artifact: 0 });
  console.log('  итог: ' + (r2.ok ? r2.text.slice(0, 140) : r2.text));
  console.log('  мои артефакты ' + p.hand.length + ', у цели ' + s.players[1].hand.length);
}

/* 5. Фазовый сдвиг: отменяет урон без менталки */
{
  const s = fresh(['omnis', 'grog', 'hrom', 'lyusya']);
  const p = s.players[0];
  p.abilities = [ab('omnis', 'fazovyi')];
  p.mana = 8; p.mental = 2;
  s.players[1].dmg = 4;
  s.turn = 1; s.phase = 'main';
  const hp = p.hp;
  const r = E.apply(s, 'attack', { target: 0 });
  console.log('фазовый сдвиг: ' + (r.ok ? r.text : r.text).slice(0, 90));
  console.log('  HP ' + hp + ' -> ' + p.hp + ', менталка ' + p.mental);
}
