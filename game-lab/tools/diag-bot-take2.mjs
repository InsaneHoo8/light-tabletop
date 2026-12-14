import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

const s = E.newGame({ count: 4, seed: 300000 });
E.runBotsPick(s, -1);
console.log('фаза: ' + s.phase + ', ход: ' + s.turn + ', pendingDeck ' + !!s.pendingDeck + ', pendingChoice ' + !!s.pendingChoice);

const mv = E.botMove(s, 1);
console.log('mv: ' + JSON.stringify(mv));
console.log('apply: ' + JSON.stringify(E.apply(s, mv.action, mv.picks)));
