import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const bad = "ops: [{ t: 'puppet', who: 'target', bonus: 2 }], choosePuppet: true },";
const good = "ops: [{ t: 'puppet', who: 'target', bonus: 2 }] },";

if (s.includes(bad)) {
  s = s.replace(bad, good);
  console.log('ok: метка убрана из варианта');
}

const tail = "   ] },\n   { id: 'bronya'";
const tailNew = "   ], choosePuppet: true },\n   { id: 'bronya'";

if (s.includes(tail)) {
  s = s.replace(tail, tailNew);
  console.log('ok: метка добавлена в способность');
}

fs.writeFileSync(p, s, 'utf8');
