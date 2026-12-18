import fs from 'node:fs';

const p = 'game-lab/tools/desc-from-ops.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "    case 'stealArtifact':\n      return `крадёт ${NUM(n || 1)} ${ART(n || 1)}`;";
const neu = "    case 'stealArtifact':\n      if (w === 'others') return `крадёт по ${NUM(n || 1)} случайному артефакту у каждого игрока`;\n      return `крадёт ${NUM(n || 1)} ${ART(n || 1)}`;";

if (!s.includes(old)) throw new Error('не найдено описание кражи');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('русское описание кражи у всех обновлено');
