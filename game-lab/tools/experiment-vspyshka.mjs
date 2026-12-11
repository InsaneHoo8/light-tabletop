/* Сравнение вариантов карты «Вспышка Бездны» на одинаковых сидах.

   node game-lab/tools/experiment-vspyshka.mjs [партий]
*/

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const GAMES = Number(process.argv[2] || 900);
const SEED = 910000;

const mag = D.CHARACTERS.find(function (c) { return c.id === 'mag'; });
const flash = mag.abilities.find(function (a) { return a.id === 'vspyshka'; });

const original = JSON.parse(JSON.stringify(flash));

function run(label) {
  const wins = new Map();
  const plays = new Map();
  let done = 0;

  for (let i = 0; i < GAMES; i++) {
    const s = E.newGame({ count: 4, seed: SEED + i });
    E.runBotsPick(s, -1);
    let guard = 0;
    while (!E.isOver(s) && guard++ < 3000) {
      const mv = E.botMove(s, 1);
      if (!mv) break;
      const res = E.apply(s, mv.action, mv.picks);
      if (!res.ok) break;
    }
    for (const p of s.players) plays.set(p.name, (plays.get(p.name) || 0) + 1);
    if (!E.isOver(s) || s.winner === null) continue;
    done++;
    const winner = s.players[s.winner].name;
    wins.set(winner, (wins.get(winner) || 0) + 1);
  }

  const rate = function (id) {
    const ch = D.CHARACTERS.find(function (c) { return c.id === id; });
    const w = wins.get(ch.name) || 0;
    const p = plays.get(ch.name) || 0;
    return p ? Number(((w / p) * 100).toFixed(1)) : 0;
  };

  const magRate = rate('mag');
  const etkora = rate('etkora');
  console.log(label.padEnd(34) + 'маг ' + String(magRate).padStart(5) + '%   Эт’Кора ' + String(etkora).padStart(5) + '%   партий ' + done);
  return magRate;
}

function setFlash(cost, dmg, self) {
  flash.cost = cost;
  flash.ops = [{ t: 'dmg', who: 'target', n: dmg }, { t: 'dmg', who: 'self', n: self }];
  flash.desc = dmg + ' урона цели и ' + self + ' себе';
}

/* как сейчас */
setFlash(2, 6, 2);
const base = run('сейчас: 2 энергии, 6 урона, себе 2');

/* варианты */
setFlash(3, 6, 2);
run('вариант A: 3 энергии, 6 урона, себе 2');

setFlash(2, 5, 2);
run('вариант B: 2 энергии, 5 урона, себе 2');

setFlash(2, 6, 3);
run('вариант C: 2 энергии, 6 урона, себе 3');

setFlash(2, 5, 1);
run('вариант D: 2 энергии, 5 урона, себе 1');

/* вернуть как было */
flash.cost = original.cost;
flash.ops = original.ops;
flash.desc = original.desc;

console.log('карта возвращена в исходное состояние');
