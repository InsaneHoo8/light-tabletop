/* Полная матрица дуэлей и длина партий по парам. */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const PER_PAIR = Number(process.argv[2] || 100);
const NOISE = process.argv[3] === undefined ? 0.2 : Number(process.argv[3]);
const chars = D.CHARACTERS;

function duel(idA, idB, seed) {
  const s = E.newGame({ count: 2, seed: seed, chars: [idA, idB], humanIdx: -1 });
  E.runBotsPick(s, -1);
  let guard = 0;
  while (!E.isOver(s) && guard++ < 4000) {
    const mv = E.botMove(s, NOISE);
    if (!mv) break;
    if (!E.apply(s, mv.action, mv.picks).ok) break;
  }
  if (!E.isOver(s) || s.winner === null || s.winner === undefined) return { win: 0.5, rounds: s.round };
  return { win: s.winner === 0 ? 1 : 0, rounds: s.round };
}

let seed = 1200000;
const matrix = [];
for (let i = 0; i < chars.length; i++) matrix.push(new Array(chars.length).fill(null));
const pairRounds = {};

for (let i = 0; i < chars.length; i++) {
  for (let j = i + 1; j < chars.length; j++) {
    let winsA = 0, played = 0, rounds = 0;
    for (let k = 0; k < PER_PAIR; k++) {
      const flip = k % 2 === 1;
      const r = flip ? duel(chars[j].id, chars[i].id, seed++) : duel(chars[i].id, chars[j].id, seed++);
      if (r.win === 0.5) continue;
      played++;
      winsA += flip ? 1 - r.win : r.win;
      rounds += r.rounds;
    }
    const rateA = played ? winsA / played : 0.5;
    matrix[i][j] = rateA;
    matrix[j][i] = 1 - rateA;
    pairRounds[chars[i].name + ' — ' + chars[j].name] = played ? rounds / played : 0;
  }
}

console.log('дуэлей на пару: ' + PER_PAIR + ', случайность: ' + NOISE + '\n');
const header = ['персонаж'];
for (const c of chars) header.push(c.name);
console.log(header.join('\t'));
for (let i = 0; i < chars.length; i++) {
  const row = [chars[i].name];
  for (let j = 0; j < chars.length; j++) {
    if (i === j) row.push('—');
    else row.push(Math.round(matrix[i][j] * 100) + '%');
  }
  console.log(row.join('\t'));
}

console.log('\nсамые долгие пары (средние круги):');
Object.entries(pairRounds).sort((a, b) => b[1] - a[1]).slice(0, 10)
  .forEach(([k, v]) => console.log('  ' + k + ': ' + v.toFixed(1)));
