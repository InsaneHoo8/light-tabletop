/* Проверка, что браузерный интерфейс использует движок правильно:
   те же вызовы, что делает app.js, но без страницы. */

import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync('game-lab/web/bundle.js', 'utf8');
const sandbox = { window: {}, console };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const E = sandbox.window.Engine;
const D = sandbox.window.GameData;

const problems = [];
const s = E.newGame({ count: 4, seed: 12345, chars: ['lyusya', 'hrom', 'grog', 'mag'] });
E.runBotsPick(s, -1);
s.players[0].name = 'Вы, ' + D.CHARACTERS.find((c) => c.id === 'lyusya').name;

let moves = 0;
let guard = 0;

while (!E.isOver(s) && guard++ < 400) {
  if (s.turn !== 0) {
    const mv = E.botMove(s, 0.2);
    if (!mv) break;
    const r = E.apply(s, mv.action, mv.picks);
    if (!r.ok) { problems.push('бот: ' + r.text); break; }
    continue;
  }

  const p = s.players[0];
  if (p.antiChoicePending) {
    const r = E.apply(s, 'antiChoice', { choice: 0 });
    if (!r.ok) problems.push('анти-бутерброд: ' + r.text);
    else moves++;
    continue;
  }
  const nb = E.neighbors(s, 0);
  let done = false;

  /* способность с целью */
  for (let i = 0; i < p.abilities.length; i++) {
    const ab = p.abilities[i];
    if (ab.reaction || ab.modes) continue;
    const cost = ab.cost + (p.tax || 0);
    if (p.mana < cost) continue;
    if (ab.requireArtifacts && p.hand.length < ab.requireArtifacts) continue;
    if (ab.needArtifacts && p.hand.length < ab.needArtifacts) continue;
    const picks = { ability: i };
    if (ab.target) picks.target = E.playerTargets(s, p)[0] ? E.playerTargets(s, p)[0].index : null;
    if (ab.target && picks.target === null) continue;
    const r = E.apply(s, 'ability', picks);
    if (!r.ok) problems.push('способность ' + ab.name + ': ' + r.text);
    else moves++;
    done = true;
    break;
  }

  if (!done && p.hand.length) {
    const art = E.artifactById(p.hand[0]);
    const picks = { artifact: 0 };
    if (art.target) picks.target = E.playerTargets(s, p)[0] ? E.playerTargets(s, p)[0].index : null;
    if (art.target && picks.target === null) picks.target = null;
    const r = E.apply(s, 'useArtifact', picks);
    if (!r.ok) {
      const ex = E.apply(s, 'exchange', { artifact: 0, mode: 0 });
      if (!ex.ok) problems.push('обмен: ' + ex.text);
      else moves++;
    } else moves++;
    done = true;
  }

  if (!done && nb.length) {
    const r = E.apply(s, 'attack', { target: nb[0] });
    if (!r.ok) problems.push('атака: ' + r.text);
    else moves++;
    done = true;
  }

  if (!done) {
    const r = E.apply(s, 'take', {});
    if (!r.ok) { E.apply(s, 'pass', {}); }
    moves++;
  }
}

console.log('ходов сделано: ' + moves + ', кругов: ' + s.round + ', партия окончена: ' + E.isOver(s));

if (problems.length) {
  console.log('ОШИБКИ:');
  for (const p of problems) console.log('  ' + p);
  process.exit(1);
}

console.log('интерфейс использует движок правильно');
