import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`  /* под рёвом бот может только ударить обидчика */`,
  `  /* ловушка: бот не выбирает действия, которые вредят её владельцу */
  if (p.noTargetIdx !== null && p.noTargetIdx !== undefined) {
    out = out.filter(function (c) {
      if (c.action === 'attack') return c.picks && c.picks.target !== p.noTargetIdx;
      return !trapBlocksTarget(s, p, c.picks || {});
    });
    if (!out.length) out.push({ action: 'pass', picks: {}, score: 1 });
  }

  /* под рёвом бот может только ударить обидчика */`,
  'бот под ловушкой');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
