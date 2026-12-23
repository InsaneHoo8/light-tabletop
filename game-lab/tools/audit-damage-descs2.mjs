import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const D = require('../arena/cards.js');
const dmgTypes = new Set(['dmg','dmgNoEnergy','dmgMissing','dmgDiff','drainHp','shieldBreaker','dmgBonusArtifacts']);
for (const c of D.CHARACTERS) {
  for (const a of c.abilities) {
    const modes = a.modes || [];
    let hasDmg = (a.ops||[]).some(o=>dmgTypes.has(o.t));
    for (const m of modes) if ((m.ops||[]).some(o=>dmgTypes.has(o.t))) hasDmg = true;
    if (hasDmg) console.log('\nABILITY ' + c.name + ' — ' + a.name + '\nDESC: ' + a.desc + '\nOPS: ' + JSON.stringify(modes.length ? {modes:modes.map(m=>({label:m.label,ops:m.ops}))} : a.ops));
  }
}
for (const a of D.ARTIFACTS) {
  if ((a.ops||[]).some(o=>dmgTypes.has(o.t))) console.log('\nARTIFACT — ' + a.name + '\nDESC: ' + a.desc + '\nOPS: ' + JSON.stringify(a.ops));
}
