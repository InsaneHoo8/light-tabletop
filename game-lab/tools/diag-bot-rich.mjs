import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const chars = D.CHARACTERS.map(function (c) { return c.id; });
let stats = { attack: 0, useArtifact: 0, ability: 0, exchange: 0, pass: 0, take: 0, other: 0 };
let richAttack = 0, richActs = 0;
let richSamples = [];
let poorAttack = 0, poorActs = 0;
let games = 0;

for (let seed = 501; seed < 551; seed++) {
  const c2 = chars[seed % chars.length];
  const c3 = chars[(seed + 1) % chars.length];
  const c4 = chars[(seed + 2) % chars.length];
  const c1 = chars[(seed + 3) % chars.length];
  const s = E.newGame({ count: 4, seed: seed, chars: [c1, c2, c3, c4], humanIdx: -1 });
  E.runBotsPick(s, -1);
  let guard = 0;
  while (!E.isOver(s) && guard++ < 3000) {
    const alive = s.players.filter(function (p) { return p.alive; });
    const p = s.players[s.turn];
    const mv = E.botMove(s, 0);
    if (!mv) break;
    if (alive.length === 2 && mv.action !== 'take') {
      stats[mv.action] = (stats[mv.action] || 0) + 1;
      const rich = p.hand.length >= 4 && (p.mana >= 2 || p.mental >= 2) && p.abilities.length + p.hand.length >= 4;
      if (rich) {
        richActs++;
        if (mv.action === 'attack') richAttack++;
        if (mv.action === 'attack' && richSamples.length < 25) {
          richSamples.push('раунд ' + s.round + ': ' + p.name + ' бьёт при руке ' + p.hand.length +
            ', эн ' + p.mana + ', мен ' + p.mental + ', спос ' + p.abilities.map(function (a) { return a.name; }).join(',') +
            ', арт ' + p.hand.map(function (id) { return E.artifactById(id).name; }).join(','));
        }
      }
      const poor = p.hand.length >= 4 && p.mana === 0 && p.mental === 0;
      if (poor) {
        poorActs++;
        if (mv.action === 'attack') poorAttack++;
      }
    }
    const r = E.apply(s, mv.action, mv.picks || {});
    if (!r.ok) { console.log('отказ: ' + r.text + ' ' + JSON.stringify(mv)); break; }
  }
  games++;
}
console.log('игр: ' + games + ', дуэльных ходов: ' + JSON.stringify(stats));
console.log('богатые боты (рука>=4 и есть ресурсы): атака ' + richAttack + ' из ' + richActs);
console.log('бедные боты (рука>=4, 0 энергии и 0 менталки): атака ' + poorAttack + ' из ' + poorActs);
console.log('примеры:');
richSamples.forEach(function (x) { console.log('  ' + x); });
