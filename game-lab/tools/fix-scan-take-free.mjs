import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/* взять артефакт — бесплатное действие, его бонус скана не тратит и не ограничивает */
s = s.replace(
  "} else if (s.humanIdx === p.idx && (actionId === 'attack' || actionId === 'ability' || actionId === 'useArtifact' || actionId === 'take' || actionId === 'trade')) {",
  "} else if (s.humanIdx === p.idx && (actionId === 'attack' || actionId === 'ability' || actionId === 'useArtifact' || actionId === 'trade')) {"
);
s = s.replace(
  "      (actionId === 'attack' || actionId === 'ability' || actionId === 'useArtifact' || actionId === 'take' || actionId === 'trade')) {",
  "      (actionId === 'attack' || actionId === 'ability' || actionId === 'useArtifact' || actionId === 'trade')) {"
);
fs.writeFileSync(p, s, 'utf8');
console.log('взятие артефакта не ограничено бонусом скана');
