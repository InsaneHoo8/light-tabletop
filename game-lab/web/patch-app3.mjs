import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* в выборе способности — что она делает */
rep(`        return {
          label: ab.name + ', стоимость ' + cost + ' энергии',
          run: function () { pickAbilityTarget(ab, i); }
        };`,
  `        return {
          label: ab.name + ', ' + cost + ' энергии' + (ab.desc ? '. ' + ab.desc : ''),
          run: function () { pickAbilityTarget(ab, i); }
        };`,
  'описание в выборе способности');

/* в выборе артефакта — что он делает */
rep(`        return {
          label: art.name + ', цена ' + price + ' менталки',
          run: function () { pickArtifactTarget(art, i); }
        };`,
  `        return {
          label: art.name + ', ' + price + ' менталки' + (art.desc ? '. ' + art.desc : ''),
          run: function () { pickArtifactTarget(art, i); }
        };`,
  'описание в выборе артефакта');

/* в выборе варианта — что делает вариант */
rep(`        return {
          label: m.label + ', стоимость ' + m.cost,
          run: function () { afterMode(ab, index, mi); }
        };`,
  `        return {
          label: m.label + ', ' + m.cost + ' энергии. ' + describeOps(m.ops),
          run: function () { afterMode(ab, index, mi); }
        };`,
  'описание у варианта');

/* короткое описание эффектов варианта */
rep(`  function needsTargetCard(card) {`,
  `  /* короткий пересказ эффектов варианта: сила, щит, лечение, кража */
  function describeOps(ops) {
    if (!ops || !ops.length) return '';
    var parts = [];
    ops.forEach(function (o) {
      if (o.t === 'dmg') parts.push('урон ' + o.n + (o.who === 'others' ? ' всем' : o.who === 'self' ? ' себе' : ''));
      else if (o.t === 'heal') parts.push('лечение ' + o.n);
      else if (o.t === 'shield') parts.push('щит ' + o.n);
      else if (o.t === 'extraAction') parts.push('дополнительное действие');
      else if (o.t === 'skip') parts.push('пропуск хода');
      else if (o.t === 'energy') parts.push('энергия ' + (o.n > 0 ? '+' : '') + o.n);
      else if (o.t === 'mental') parts.push('менталка ' + (o.n > 0 ? '+' : '') + o.n);
      else if (o.t === 'stealAbility') parts.push('кража способности');
      else if (o.t === 'stealArtifact') parts.push('кража артефакта');
      else if (o.t === 'gainMaxHp') parts.push('прирост здоровья ' + o.n);
    });
    return parts.join(', ');
  }

  function needsTargetCard(card) {`,
  'пересказ эффектов');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
