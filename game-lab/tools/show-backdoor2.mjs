import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
for (let i = 229; i <= 236; i++) console.log((i + 1) + ': ' + JSON.stringify(lines[i]));
