import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

s = s.replace(/pileAfterUse\(s, p, ab\);/g, 'pileAfterUse(s, p, ab, events);');
s = s.replace(/pileAfterUse\(s, v, ab\);/g, 'pileAfterUse(s, v, ab, events);');
s = s.replace(/pileAfterUse\(s, tdod, lostD\);/g, 'pileAfterUse(s, tdod, lostD, events);');
s = s.replace(/pileAfterUse\(s, botVictim, botAb\);/g, 'pileAfterUse(s, botVictim, botAb, events);');
s = s.replace(/pileAfterUse\(s, vic, ab\);/g, 'pileAfterUse(s, vic, ab, events);');
s = s.replace('function pileAfterUse(s, p, ab) {', 'function pileAfterUse(s, p, ab, events) {');

fs.writeFileSync(p, s, 'utf8');
console.log('pileAfterUse получает события');
