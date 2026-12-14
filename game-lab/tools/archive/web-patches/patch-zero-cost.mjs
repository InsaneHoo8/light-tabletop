import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  function mentalAcc(n) { return plural(n, 'менталку', 'ментальные', 'менталок'); }`;
const old2 = `  function mentalAcc(n) { return plural(n, 'менталку', 'менталки', 'менталок'); }`;
const neu = `  function mentalAcc(n) {
    if (n === 0) return 'менталки';
    return plural(n, 'менталку', 'менталки', 'менталок');
  }`;

if (s.includes(old)) {
  s = s.replace(old, neu);
} else if (s.includes(old2)) {
  s = s.replace(old2, neu);
} else {
  throw new Error('не найдена функция mentalAcc');
}

fs.writeFileSync(p, s, 'utf8');
console.log('форма для нуля: 0 менталки');
