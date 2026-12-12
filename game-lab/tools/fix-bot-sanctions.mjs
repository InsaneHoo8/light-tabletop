import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "  if (!p.tookArtifact && (s.deck.length || s.oldDiscard.length || s.newDiscard.length) && p.hand.length < p.artifactLimit) {";
const neu = "  if (!p.tookArtifact && !p.noTakeArtifacts && (s.deck.length || s.oldDiscard.length || s.newDiscard.length) && p.hand.length < p.artifactLimit) {";

if (!s.includes(old)) throw new Error('не найден кандидат взятия у бота');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('бот: не берёт артефакт под санкциями');
