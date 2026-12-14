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

/* 1. Способности: не копим блок удара и не лечимся на полном здоровье */
rep(`      if (hasShieldOp(def) && shieldCardsFull(p)) continue;
      var needT = needsTarget(def);
      if (needT && weak === null) continue;`,
  `      if (hasShieldOp(def) && shieldCardsFull(p)) continue;

      var opsAb = def.ops || [];
      var onlyHealAb = opsAb.length && opsAb.every(function (o) { return o.t === 'heal' || o.t === 'shield' || o.t === 'blockNext'; });
      var anyDamageAb = opsAb.some(function (o) { return o.t === 'dmg' || o.t === 'shieldBreaker' || o.t === 'dmgDiff'; });
      if (opsAb.some(function (o) { return o.t === 'blockNext'; }) && p.blockNext > 0) continue;
      if (onlyHealAb && !anyDamageAb && p.hp >= p.maxHp) continue;

      var needT = needsTarget(def);
      if (needT && weak === null) continue;`,
  'бот: способности без пользы');

/* 2. Артефакты: то же самое */
rep(`    if (s.forbidArtifactMin && art.cost >= s.forbidArtifactMin) continue;
    if (p.noArtifacts > 0) continue;
    if (hasShieldOp(art) && shieldCardsFull(p)) continue;`,
  `    if (s.forbidArtifactMin && art.cost >= s.forbidArtifactMin) continue;
    if (p.noArtifacts > 0) continue;
    if (hasShieldOp(art) && shieldCardsFull(p)) continue;

    var opsArt = art.ops || [];
    var onlyHealArt = opsArt.length && opsArt.every(function (o) { return o.t === 'heal' || o.t === 'shield' || o.t === 'blockNext'; });
    var anyDamageArt = opsArt.some(function (o) { return o.t === 'dmg' || o.t === 'shieldBreaker' || o.t === 'dmgDiff'; });
    if (opsArt.some(function (o) { return o.t === 'blockNext'; }) && p.blockNext > 0) continue;
    if (onlyHealArt && !anyDamageArt && p.hp >= p.maxHp) continue;`,
  'бот: артефакты без пользы');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
