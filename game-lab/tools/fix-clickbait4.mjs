import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `  if (cur.skipNext > 0) {`;

if (s.includes("cur.name + ' обязан атаковать '")) {
  console.log('напоминание уже есть');
} else {
  if (!s.includes(anchor)) throw new Error('не найдено место для напоминания');

  const reminder = `  if (cur.forceAttack !== null && cur.forceAttack !== undefined) {
    events.push(cur.name + ' обязан атаковать ' +
      (cur.forceAttack >= 0 ? s.players[cur.forceAttack].name : 'соседа') +
      (cur.forceNot !== null && cur.forceNot !== undefined ? ', но не ' + s.players[cur.forceNot].name : '') + '.');
  }

  if (cur.skipNext > 0) {`;

  s = s.replace(anchor, reminder);
  fs.writeFileSync(p, s, 'utf8');
  console.log('напоминание добавлено');
}
