import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    window.__game = {
      state: function () { return state; },
      finish: function () { render(); renderActions(); }
    };`;
const neu = `    window.__game = {
      state: function () { return state; },
      finish: function () { render(); renderActions(); },
      resume: function () { resumeGame(); },
      save: function () { saveGame(); }
    };`;

if (!s.includes(old)) throw new Error('не найден блок моста');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('мост расширен: state, finish, resume, save');
