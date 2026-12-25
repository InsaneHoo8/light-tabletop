import fs from 'node:fs';

const dp = 'game-lab/tools/desc-from-ops.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');
const oldRu = `  const body = (ability.ops || []).map(opText).filter(Boolean).join(', ');
  return body || ability.desc || '';`;
const newRu = `  const body = (ability.ops || []).map(opText).filter(Boolean).join(', ');
  const req = ability.requireArtifacts ? '; нужно минимум ' + ability.requireArtifacts + ' артефакта в руке' : '';
  return (body || ability.desc || '') + req;`;
if (!d.includes(oldRu)) throw new Error('не найдено RU описание способности');
d = d.replace(oldRu, newRu);
fs.writeFileSync(dp, d, 'utf8');
console.log('RU описание: требование артефакта');

const ep = 'game-lab/tools/en/desc-en.mjs';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
const oldEn = `  const body = opsText(ability.ops);
  return body;`;
const newEn = `  const body = opsText(ability.ops);
  const req = ability.requireArtifacts ? '; requires at least ' + ability.requireArtifacts + (ability.requireArtifacts === 1 ? ' artifact' : ' artifacts') + ' in hand' : '';
  return body + req;`;
if (!e.includes(oldEn)) throw new Error('не найдено EN описание способности');
e = e.replace(oldEn, newEn);
fs.writeFileSync(ep, e, 'utf8');
console.log('EN описание: требование артефакта');
