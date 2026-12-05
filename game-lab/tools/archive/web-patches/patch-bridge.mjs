import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      state: function () { return state; },
      finish: function () { render(); renderActions(); }`;
const neu = `      state: function () { return state; },
      finish: function () { render(); renderActions(); },
      resume: function () { resumeGame(); }`;

if (!s.includes(old)) throw new Error('не найден тестовый мост');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('мост для проверки восстановления добавлен');
