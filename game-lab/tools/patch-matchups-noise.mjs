import fs from 'node:fs';

const p = 'game-lab/tools/experiment-matchups.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (!s.includes('const NOISE')) {
  s = s.replace(`const PER_PAIR = Number(process.argv[2] || 200);`,
    `const PER_PAIR = Number(process.argv[2] || 200);
const NOISE = process.argv[3] === undefined ? 0.2 : Number(process.argv[3]);`);
  s = s.replace(`const mv = E.botMove(s, 1);`, `const mv = E.botMove(s, NOISE);`);
  s = s.replace(`console.log('дуэлей на пару: ' + PER_PAIR);`,
    `console.log('дуэлей на пару: ' + PER_PAIR + ', случайность ходов: ' + NOISE);`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('матчапы: случайность ходов теперь настраивается');
} else {
  console.log('уже настроено');
}
