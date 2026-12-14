/* Почему бот получает отказ на взятии артефакта. */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

const s = E.newGame({ count: 4, seed: 300000 });
E.runBotsPick(s, -1);
const p = s.players[s.turn];
console.log('игрок ' + p.name + ', рука ' + p.hand.length + ', лимит ' + p.artifactLimit);
console.log('колода ' + s.deck.length + ', старый сброс ' + s.oldDiscard.length + ', новый ' + s.newDiscard.length);
console.log('took ' + p.tookArtifact + ', санкции ' + p.noTakeArtifacts);

const mv = E.botMove(s, 1);
console.log('бот предлагает: ' + JSON.stringify(mv));
const r = E.apply(s, mv.action, mv.picks);
console.log('ответ: ' + JSON.stringify(r));
