import fs from 'node:fs';
const p = 'game-lab/tools/build-en.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = "  copy.desc = capitalize(describeArtifact(a));\n  return copy;";
const neu = "  copy.desc = capitalize(describeArtifact(a));\n  delete copy.detail;\n  return copy;";
if (!s.includes(old)) throw new Error('не найден артефактный блок build-en');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('build-en: detail артефактов удаляется');
