import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  /* ловушка: бот не выбирает действия, которые вредят её владельцу */`;

const neu = `  /* Пьяная траектория: только при наличии урона и не в автора урона */
  out = out.filter(function (c) {
    if (c.action === 'ability' && c.picks && c.picks.ability !== undefined) {
      var refAb = p.abilities[c.picks.ability];
      if (refAb && refAb.reflectLast) {
        if (!(p.lastDamage > 0)) return false;
        if (c.picks.target === p.lastAttacker) return false;
      }
    }
    return true;
  });

  /* ловушка: бот не выбирает действия, которые вредят её владельцу */`;

if (!s.includes(old)) throw new Error('не найден фильтр ловушки');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('бот не выбирает запрещённую цель для траектории');
