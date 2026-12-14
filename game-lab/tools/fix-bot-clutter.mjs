import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    var scA = scoreOps(art.ops, s, p, needA ? weak : null);
    out.push({
      action: 'useArtifact',
      picks: { artifact: k, target: needA ? weak : null },
      score: scA / Math.max(1, pay + 1)
    });`;

const neu = `    var scA = scoreOps(art.ops, s, p, needA ? weak : null);

    /* при большой руке бот перестаёт тратить ходы на мелкие артефакты и чаще бьёт */
    var clutter = 1 / (1 + Math.max(0, p.hand.length - 3) * 0.25);

    out.push({
      action: 'useArtifact',
      picks: { artifact: k, target: needA ? weak : null },
      score: (scA / Math.max(1, pay + 1)) * clutter
    });`;

if (!s.includes(old)) throw new Error('не найден скоринг артефактов');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('бот: штраф за захламлённую руку');
