import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "el.turnInfo.textContent = 'Ходит ' + state.players[state.turn].name + '.';";
const neu = "el.turnInfo.textContent = orderText() + 'Ходит ' + state.players[state.turn].name + '.';";

if (!s.includes(old)) throw new Error('не найдена строка о чужом ходе');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('порядок хода показывается всегда');
