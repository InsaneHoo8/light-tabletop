import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `  rules: [`;

if (!s.includes('must attack a neighbour, but not')) {
  const extra =
    `  rules: [
    [/^(.+) на своём ходу обязан атаковать соседа, но не (.+)\\.$/, '$1 must attack a neighbour on their turn, but not $2.'],
    [/^(.+) обязан атаковать соседа, но не (.+)\\.$/, '$1 must attack a neighbour, but not $2.'],
    [/^(.+) обязан атаковать соседа\\.$/, '$1 must attack a neighbour.'],
`;

  s = s.replace(anchor, extra);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлены правила принуждения');
} else {
  console.log('уже есть');
}
