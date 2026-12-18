import fs from 'node:fs';

/* matrix */
{
  const file = 'game-lab/tools/experiment-duel-matrix.mjs';
  let s = fs.readFileSync(file, 'utf8');
  const old = `    for (let k = 0; k < PER_PAIR; k++) {
      const r = duel(chars[i].id, chars[j].id, seed++);
      if (r.win === 0.5) continue;
      played++;
      winsA += r.win;
      rounds += r.rounds;
    }`;
  const neu = `    for (let k = 0; k < PER_PAIR; k++) {
      const flip = k % 2 === 1;
      const r = flip ? duel(chars[j].id, chars[i].id, seed++) : duel(chars[i].id, chars[j].id, seed++);
      if (r.win === 0.5) continue;
      played++;
      winsA += flip ? 1 - r.win : r.win;
      rounds += r.rounds;
    }`;
  if (!s.includes(old)) throw new Error('matrix loop not found');
  s = s.replace(old, neu);
  fs.writeFileSync(file, s, 'utf8');
  console.log('ok: matrix alternating seats');
}

/* matchups */
{
  const file = 'game-lab/tools/experiment-matchups.mjs';
  let s = fs.readFileSync(file, 'utf8');
  const old = `    for (let k = 0; k < PER_PAIR; k++) {
      const r = duel(chars[i].id, chars[j].id, seed++);
      if (r === 0.5) continue;
      played++;
      winsA += r;
    }`;
  const neu = `    for (let k = 0; k < PER_PAIR; k++) {
      const flip = k % 2 === 1;
      const r = flip ? duel(chars[j].id, chars[i].id, seed++) : duel(chars[i].id, chars[j].id, seed++);
      if (r === 0.5) continue;
      played++;
      winsA += flip ? 1 - r : r;
    }`;
  if (!s.includes(old)) throw new Error('matchups loop not found');
  s = s.replace(old, neu);
  fs.writeFileSync(file, s, 'utf8');
  console.log('ok: matchups alternating seats');
}

/* weak pairs diag */
{
  const file = 'game-lab/tools/diag-duel-weak.mjs';
  let s = fs.readFileSync(file, 'utf8');
  const old = `    const s = E.newGame({ count: 2, seed: seed++, chars: [a, b], humanIdx: -1 });`;
  const neu = `    const flip = g % 2 === 1;
    const s = E.newGame({ count: 2, seed: seed++, chars: flip ? [b, a] : [a, b], humanIdx: -1 });`;
  if (!s.includes(old)) throw new Error('diag loop not found');
  s = s.replace(old, neu);
  fs.writeFileSync(file, s, 'utf8');
  console.log('ok: diag alternating seats');
}
