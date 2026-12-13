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

/* 1. Обычная атака: запрещено бить владельца ловушки */
rep(`    if (p.restrictArmed && p.restrictTarget !== null && picks.target === p.restrictTarget) {
      return { ok: false, text: 'Мирный договор: эту цель бить нельзя до конца хода.' };
    }`,
  `    if (p.restrictArmed && p.restrictTarget !== null && picks.target === p.restrictTarget) {
      return { ok: false, text: 'Мирный договор: эту цель бить нельзя до конца хода.' };
    }

    if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && picks.target === p.noTargetIdx) {
      return { ok: false, text: 'Гравитационная ловушка: наносить урон ' + s.players[p.noTargetIdx].gen + ' нельзя.' };
    }`,
  'атака запрещена по ловушке');

/* 2. Проверка способности и артефакта: не вредят ли владельцу ловушки */
rep(`  } else if (actionId === 'ability') {`,
  `  } else if (actionId === 'ability') {
    var trapHit = trapBlocksTarget(s, p, picks);
    if (trapHit) return trapHit;
`,
  'способность под ловушкой');

rep(`  } else if (actionId === 'useArtifact') {`,
  `  } else if (actionId === 'useArtifact') {
    var trapHitArt = trapBlocksTarget(s, p, picks);
    if (trapHitArt) return trapHitArt;
`,
  'артефакт под ловушкой');

/* 3. Помощник проверки */
rep(`function psyhozTarget(s, victimIdx, actorIdx) {`,
  `/* запрет ловушки: цель не может вредить её владельцу ни атакой, ни картой */
function trapBlocksTarget(s, p, picks) {
  if (p.noTargetIdx === null || p.noTargetIdx === undefined) return null;

  var forbidden = p.noTargetIdx;

  if (picks.target === forbidden) {
    return { ok: false, text: 'Гравитационная ловушка: наносить урон ' + s.players[forbidden].gen + ' нельзя.' };
  }

  /* массовые карты тоже задевают владельца */
  var isArtifact = picks.ability === undefined;
  var def = null;

  if (isArtifact) {
    if (picks.artifact === undefined) return null;
    def = artifactById(p.hand[Number(picks.artifact)]);
  } else {
    def = p.abilities[Number(picks.ability)];
  }
  if (!def) return null;

  if (def.modes) {
    if (picks.mode === undefined || picks.mode === null) return null;
    def = def.modes[picks.mode];
    if (!def) return null;
  }

  var ops = def.ops || [];
  var hitsEveryone = ops.some(function (o) {
    return o.t === 'dmg' && (o.who === 'others' || o.who === 'all' || o.who === 'neighbors');
  });

  if (hitsEveryone) {
    return { ok: false, text: 'Гравитационная ловушка: это заденет ' + s.players[forbidden].gen + ', а наносить ему урон нельзя.' };
  }

  return null;
}

function psyhozTarget(s, victimIdx, actorIdx) {`,
  'помощник ловушки');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
