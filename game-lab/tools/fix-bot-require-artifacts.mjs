import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      if (ab.needArtifacts && p.hand.length < ab.needArtifacts) continue;`;
const neu = `      if (ab.needArtifacts && p.hand.length < ab.needArtifacts) continue;
      if (ab.requireArtifacts && p.hand.length < ab.requireArtifacts) continue;`;

if (!s.includes(old)) throw new Error('не найден фильтр needArtifacts у бота');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('бот не играет карту без нужных артефактов');
