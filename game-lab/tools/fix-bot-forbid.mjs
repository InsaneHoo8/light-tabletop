import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`      if (s.forbidExpensive && cost >= s.forbidExpensive) continue;
      if (p.noAbilities > 0) continue;`,
  `      if (s.forbidExpensive && cost >= s.forbidExpensive) continue;
      if (s.forbidAbilityMin && cost >= s.forbidAbilityMin) continue;
      if (p.noAbilities > 0) continue;`,
  'бот: запрет способностей по цене');

rep(`    if (p.mental < pay) continue;
    if (p.noArtifacts > 0) continue;`,
  `    if (p.mental < pay) continue;
    if (s.forbidArtifactMin && art.cost >= s.forbidArtifactMin) continue;
    if (p.noArtifacts > 0) continue;`,
  'бот: запрет артефактов по цене');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
