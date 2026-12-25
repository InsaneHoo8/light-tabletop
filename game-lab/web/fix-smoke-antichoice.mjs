import fs from 'node:fs';

const p = 'game-lab/web/smoke.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = `  const p = s.players[0];
  const nb = E.neighbors(s, 0);
  let done = false;`;
const neu = `  const p = s.players[0];
  if (p.antiChoicePending) {
    const r = E.apply(s, 'antiChoice', { choice: 0 });
    if (!r.ok) problems.push('анти-бутерброд: ' + r.text);
    else moves++;
    continue;
  }
  const nb = E.neighbors(s, 0);
  let done = false;`;
if (!s.includes(old)) throw new Error('не найдено начало хода в smoke');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('smoke: обрабатывает выбор анти-бутерброда');
