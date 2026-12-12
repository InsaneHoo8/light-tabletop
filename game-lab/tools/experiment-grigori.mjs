/* Проверка вариантов пассивки Григория в условиях, когда боты всегда берут артефакт.

   node game-lab/tools/experiment-grigori.mjs [партий]
*/

import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const GAMES = Number(process.argv[2] || 1200);
const SEED = 800000;

const origin = fs.readFileSync('game-lab/arena/engine.js', 'utf8');
const variants = [
  { label: 'сейчас: 1 артефакт урон, 2 лечение, 3 защита', text: origin },
  { label: 'без третьей ступени: 1 урон, 2 лечение', text: origin.replace("t.charId === 'grigori' && t.hand.length >= 3", "t.charId === 'grigori' && t.hand.length >= 99") },
  { label: 'только урон и лечение с двух: 2 урон, 3 лечение', text: origin.replace("p.charId === 'grigori' && p.hand.length >= 1", "p.charId === 'grigori' && p.hand.length >= 2").replace("th.charId === 'grigori' && th.hand.length >= 2", "th.charId === 'grigori' && th.hand.length >= 3").replace("t.charId === 'grigori' && t.hand.length >= 3", "t.charId === 'grigori' && t.hand.length >= 99") }
];

let fileNo = 0;
function runVariant(text, takeFirst) {
  fileNo++;
  const fileName = 'engine-tmp-' + fileNo + '.js';
  fs.writeFileSync('game-lab/arena/' + fileName, text, 'utf8');
  const E = require('../arena/' + fileName);
  const D = require('../arena/cards.js');

  const wins = new Map();
  const plays = new Map();
  let done = 0;

  for (let i = 0; i < GAMES; i++) {
    const s = E.newGame({ count: 4, seed: SEED + i, styles: ['random', 'random', 'random', 'random'] });
    E.runBotsPick(s, -1);

    let guard = 0;
    while (!E.isOver(s) && guard++ < 3000) {
      const p = s.players[s.turn];
      if (takeFirst && !p.tookArtifact && (s.deck.length || s.oldDiscard.length) && p.hand.length < p.artifactLimit) {
        if (E.apply(s, 'take', {}).ok) continue;
      }
      const mv = E.botMove(s, 1);
      if (!mv) break;
      if (!E.apply(s, mv.action, mv.picks).ok) break;
    }

    for (const pl of s.players) plays.set(pl.name, (plays.get(pl.name) || 0) + 1);
    if (!E.isOver(s) || s.winner === null) continue;
    done++;
    wins.set(s.players[s.winner].name, (wins.get(s.players[s.winner].name) || 0) + 1);
  }

  const grigori = D.CHARACTERS.find(function (c) { return c.id === 'grigori'; });
  const grigoriRate = plays.get(grigori.name) ? Number(((wins.get(grigori.name) || 0) / plays.get(grigori.name) * 100).toFixed(1)) : 0;

  const rates = D.CHARACTERS.map(function (c) {
    const w = wins.get(c.name) || 0;
    const p = plays.get(c.name) || 0;
    return p ? Number(((w / p) * 100).toFixed(1)) : 0;
  });

  return { grigori: grigoriRate, spread: Number((Math.max(...rates) - Math.min(...rates)).toFixed(1)), done };
}

for (const v of variants) {
  const base = runVariant(v.text, false);
  const take = runVariant(v.text, true);
  console.log(v.label);
  console.log('  обычные боты: Григорий ' + base.grigori + '%, разброс ' + base.spread);
  console.log('  берут артефакт: Григорий ' + take.grigori + '%, разброс ' + take.spread);
}

for (let i = 1; i <= fileNo; i++) {
  try { fs.unlinkSync('game-lab/arena/engine-tmp-' + i + '.js'); } catch (e) { /* нет файла */ }
}
console.log('временный движок удалён');
