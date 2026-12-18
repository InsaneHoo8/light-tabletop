import fs from 'node:fs';

const changes = [
  ['game-lab/tools/experiment-matchups.mjs', "chars: [idA, idB], humanIdx: 0", "chars: [idA, idB], humanIdx: -1"],
  ['game-lab/tools/experiment-matchups.mjs', "const s = E.newGame({ count: 2, seed: seed, chars: [idA, idB], humanIdx: 0 });", "const s = E.newGame({ count: 2, seed: seed, chars: [idA, idB], humanIdx: -1 });"],
  ['game-lab/tools/experiment-duel-matrix.mjs', "chars: [idA, idB], humanIdx: 0", "chars: [idA, idB], humanIdx: -1"],
  ['game-lab/tools/diag-duel-weak.mjs', "chars: [a, b], humanIdx: 0", "chars: [a, b], humanIdx: -1"]
];

for (const [file, old, neu] of changes) {
  let s = fs.readFileSync(file, 'utf8');
  if (s.includes(old)) {
    s = s.replace(old, neu);
    fs.writeFileSync(file, s, 'utf8');
    console.log('ok: ' + file);
  }
}
