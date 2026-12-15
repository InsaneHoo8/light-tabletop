/* Овердрайв: кибер-артефакты получают бонус, прочие нет */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

function run(worldArt) {
  const s = E.newGame({ count: 4, seed: 2301, chars: ['hrom', 'grog', 'lyusya', 'mag'], humanIdx: 0 });
  E.runBotsPick(s, -1);
  const p = s.players[0];
  p.abilities = [JSON.parse(JSON.stringify(D.CHARACTERS.find(c => c.id === 'hrom').abilities.find(a => a.id === 'overdrive')))];
  p.mana = 10; p.mental = 10;
  s.turn = 0; s.phase = 'main';
  E.apply(s, 'ability', { ability: 0 });

  p.hand = [worldArt];
  s.turn = 0; s.phase = 'main';
  const before = s.players.map(x => x.hp);
  const r = E.apply(s, 'useArtifact', { artifact: 0 });
  const dealt = s.players.map((x, i) => before[i] - x.hp).join('/');
  console.log(worldArt + ': ' + (r.ok ? 'ок' : r.text.slice(0, 40)) + ' | урон ' + dealt + ' | бафф после ' + p.buff);
}

run('roy');
run('klinok');
