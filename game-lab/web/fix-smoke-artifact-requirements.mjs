import fs from 'node:fs';

const p = 'game-lab/web/smoke.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = `    const cost = ab.cost + (p.tax || 0);
    if (p.mana < cost) continue;`;
const neu = `    const cost = ab.cost + (p.tax || 0);
    if (p.mana < cost) continue;
    if (ab.requireArtifacts && p.hand.length < ab.requireArtifacts) continue;
    if (ab.needArtifacts && p.hand.length < ab.needArtifacts) continue;`;
if (!s.includes(old)) throw new Error('не найден цикл способностей в smoke');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('smoke: пропускает способности, которым не хватает артефактов');
