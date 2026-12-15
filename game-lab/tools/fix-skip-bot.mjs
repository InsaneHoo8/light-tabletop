import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  /* ловушка: бот не выбирает действия, которые вредят её владельцу */`;

const neu = `  /* один пропуск за ход: бот не выбирает вторую карту с пропуском */
  if (p.skipGivenThisTurn) {
    out = out.filter(function (c) {
      var cardDef = null;
      if (c.action === 'ability' && c.picks && c.picks.ability !== undefined) cardDef = p.abilities[c.picks.ability];
      if (c.action === 'useArtifact' && c.picks && c.picks.artifact !== undefined) cardDef = artifactById(p.hand[c.picks.artifact]);
      if (!cardDef) return true;
      if (cardDef.modes) return true;
      return !(cardDef.ops || []).some(function (o) { return o.t === 'skip'; });
    });
  }

  /* ловушка: бот не выбирает действия, которые вредят её владельцу */`;

if (!s.includes(old)) throw new Error('не найден фильтр бота по ловушке');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('бот не играет второй пропуск за ход');
