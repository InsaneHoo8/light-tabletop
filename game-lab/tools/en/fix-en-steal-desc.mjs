import fs from 'node:fs';

const p = 'game-lab/tools/en/desc-en.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old1 = "    case 'stealArtifact':\n      return `steals ${NUM(n || 1)} ${ART(n || 1)}`;";
const new1 = "    case 'stealArtifact':\n      if (w === 'others') return `steals ${NUM(n || 1)} ${ART(n || 1)} from each opponent`;\n      return `steals ${NUM(n || 1)} ${ART(n || 1)}`;";
const old2 = "    case 'stealAbility':\n      return `steals ${NUM(n || 1)} ${ABIL(n || 1)}`;";
const new2 = "    case 'stealAbility':\n      if (w === 'others') return `steals ${NUM(n || 1)} ${ABIL(n || 1)} from each opponent`;\n      return `steals ${NUM(n || 1)} ${ABIL(n || 1)}`;";

if (!s.includes(old1) || !s.includes(old2)) {
  console.log('шаблоны не найдены, смотрю файл');
  const i = s.indexOf("stealArtifact");
  console.log(JSON.stringify(s.slice(i - 20, i + 260)));
  process.exit(1);
}

s = s.replace(old1, new1).replace(old2, new2);
fs.writeFileSync(p, s, 'utf8');
console.log('английские описания кражи обновлены');
