import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "  if ((s.deck.length || s.oldDiscard.length || s.newDiscard.length) && p.hand.length < p.artifactLimit) out.push({ action: 'take', picks: {}, score: 1.2 });";
const neu = "  if (!p.tookArtifact && (s.deck.length || s.oldDiscard.length || s.newDiscard.length) && p.hand.length < p.artifactLimit) {\n    /* взятие артефакта не тратит действие, поэтому бот ценит его выше */\n    out.push({ action: 'take', picks: {}, score: 3.4 });\n  }";

if (!s.includes(old)) throw new Error('не найден кандидат взятия у бота');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('бот: не берёт второй артефакт за ход и ценит первое взятие');
