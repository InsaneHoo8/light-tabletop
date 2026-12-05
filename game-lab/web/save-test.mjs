/* Проверка сохранения и восстановления партии: те же вызовы, что делает интерфейс. */

import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync('game-lab/web/bundle.js', 'utf8');
const sandbox = { window: {}, console };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const E = sandbox.window.Engine;
const D = sandbox.window.GameData;

function play(seed, chars, limit) {
  const s = E.newGame({ count: 4, seed, chars });
  E.runBotsPick(s, -1);
  const history = [];
  let guard = 0;

  while (!E.isOver(s) && guard++ < limit) {
    const p = s.players[s.turn];
    let mv = null;

    if (s.turn === 0) {
      const nb = E.neighbors(s, 0);
      const ab = p.abilities.find((a) => !a.modes && !a.reaction && p.mana >= a.cost);
      if (ab) {
        const picks = { ability: p.abilities.indexOf(ab) };
        if (ab.target) picks.target = E.playerTargets(s, p)[0].index;
        mv = { action: 'ability', picks };
      } else if (nb.length) {
        mv = { action: 'attack', picks: { target: nb[0] } };
      } else {
        mv = { action: 'take', picks: {} };
      }
    } else {
      const bm = E.botMove(s, 0.2);
      if (!bm) break;
      mv = { action: bm.action, picks: bm.picks };
    }

    const res = E.apply(s, mv.action, mv.picks);
    if (!res.ok) break;
    history.push(mv);
  }

  return { s, history };
}

const seed = 777;
const chars = ['lyusya', 'hrom', 'grog', 'mag'];
const first = play(seed, chars, 60);
const moves = first.history.length;

/* восстановление: новый движок, тот же посев, проигрываем все ходы */
const s2 = E.newGame({ count: 4, seed, chars });
E.runBotsPick(s2, -1);
let replayOk = true;
for (const mv of first.history) {
  const r = E.apply(s2, mv.action, mv.picks);
  if (!r.ok) { replayOk = false; console.log('отказ при повторе: ' + r.text); break; }
}

const sameRound = s2.round === first.s.round;
const sameHp = s2.players.every((p, i) => p.hp === first.s.players[i].hp && p.alive === first.s.players[i].alive);

console.log('ходов записано: ' + moves + ', кругов ' + first.s.round);
console.log('повтор прошёл: ' + replayOk);
console.log('совпали круг и здоровье: ' + (sameRound && sameHp));

if (!replayOk || !sameRound || !sameHp) {
  console.log('СОХРАНЕНИЕ НЕ ВОСПРОИЗВОДИТСЯ');
  process.exit(1);
}
console.log('сохранение и восстановление работают');
