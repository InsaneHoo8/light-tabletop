import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const line = s.split('\n').find(function (l) { return l.indexOf("art('railgun'") >= 0; });
if (!line) throw new Error('не найден рельсотрон');
console.log('было: ' + line.trim());

const updated = line.replace(/'space', 3,/, "'space', 2,");
if (updated === line) throw new Error('не удалось изменить цену');

s = s.replace(line, updated);
fs.writeFileSync(p, s, 'utf8');
console.log('стало: ' + updated.trim());
