import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = `    if (p.noAttack > 0) return { ok: false, text: 'Обычная атака запрещена.' };`;
const neu = `    if (p.noAttack > 0) {
      var forcedTauntAttack = p.tauntDamage > 0 && p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack >= 0 &&
        picks.target !== undefined && picks.target !== null && Number(picks.target) === p.forceAttack;
      if (!forcedTauntAttack) return { ok: false, text: 'Обычная атака запрещена.' };
    }`;
if (!s.includes(old)) throw new Error('не найдена проверка запрета атаки');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('принудительная атака по рёву разрешена даже при запрете обычной атаки');
