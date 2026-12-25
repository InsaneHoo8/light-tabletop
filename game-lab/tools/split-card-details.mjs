import fs from 'node:fs';

let edits = 0;
function patch(file, old, neu, label) {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label + ' (' + file + ')');
  s = s.replace(old, neu);
  fs.writeFileSync(file, s, 'utf8');
  edits++;
  console.log('ok: ' + label);
}

/* RU веб-страницы: подробные описания из detail */
patch('game-lab/tools/gen-web-pages.mjs',
  "const ad = lang === 'en' ? (describe(a, enCards) || a.desc) : a.desc;",
  "const ad = lang === 'en' ? (describe(a, enCards) || a.desc) : (a.detail || a.desc);",
  'web: способности подробно');
patch('game-lab/tools/gen-web-pages.mjs',
  "const ad = lang === 'en' ? (describeArtifact(a) || a.desc) : a.desc;",
  "const ad = lang === 'en' ? (describeArtifact(a) || a.desc) : (a.detail || a.desc);",
  'web: артефакты подробно');

/* Документы артефактов — подробные */
patch('game-lab/tools/gen-core-docs.mjs',
  "art.push(`- **${a.name}** — цена ${f(a.cost)}, обмен ${f(a.trade)}. ${a.desc}.`);",
  "art.push(`- **${a.name}** — цена ${f(a.cost)}, обмен ${f(a.trade)}. ${a.detail || a.desc}.`);",
  'core docs: артефакты подробно');
patch('game-lab/tools/gen-prompt-docs.mjs',
  "lines.push(`Цена ${f(a.cost)}, обмен ${f(a.trade)}. ${a.desc}.${target}`);",
  "lines.push(`Цена ${f(a.cost)}, обмен ${f(a.trade)}. ${a.detail || a.desc}.${target}`);",
  'prompt docs: артефакты по мирам подробно');
patch('game-lab/tools/gen-prompt-docs.mjs',
  "aLines.push(`**Карта ${ART_ORDINALS[i] || i + 1}. ${a.name} — цена ${f(a.cost)}, обмен ${f(a.trade)}.** ${a.desc}.${target}`);",
  "aLines.push(`**Карта ${ART_ORDINALS[i] || i + 1}. ${a.name} — цена ${f(a.cost)}, обмен ${f(a.trade)}.** ${a.detail || a.desc}.${target}`);",
  'prompt docs: артефакты всё подробно');

/* Документы способностей — подробные тексты + цель */
patch('game-lab/tools/gen-prompt-docs.mjs',
  `function abilityLine(a, index, ordinal) {
  const costWord = a.cost === 1 ? 'единица' : (a.cost >= 2 && a.cost <= 4 ? 'единицы' : 'единиц');
  const cost = a.cost === 0 ? 'бесплатно' : \`\${f(a.cost)} \${costWord} энергии\`;
  const target = a.target || (a.ops && a.ops.some((o) => o.who === 'target')) ? ' Нужна цель.' : '';
  if (a.modes) {
    return \`Пункт \${ordinal}. \${a.name} — \${cost}. \${cap(describe(a))}.\${target}\`;
  }
  return \`Пункт \${ordinal}. \${a.name} — \${cost}. \${cap(describe(a))}.\${target}\`;
}`,
  `function abilityDetail(a) {
  if (a.detail) {
    if (a.reaction) return 'реакция: ' + String(a.detail).replace(/^\\s*реакция\\s*:\\s*/i, '');
    return a.detail;
  }
  return describe(a);
}

function abilityLine(a, index, ordinal) {
  const costWord = a.cost === 1 ? 'единица' : (a.cost >= 2 && a.cost <= 4 ? 'единицы' : 'единиц');
  const cost = a.cost === 0 ? 'бесплатно' : \`\${f(a.cost)} \${costWord} энергии\`;
  const target = a.target || (a.ops && a.ops.some((o) => o.who === 'target')) ? ' Нужна цель.' : '';
  if (a.modes) {
    return \`Пункт \${ordinal}. \${a.name} — \${cost}. \${cap(abilityDetail(a))}.\${target}\`;
  }
  return \`Пункт \${ordinal}. \${a.name} — \${cost}. \${cap(abilityDetail(a))}.\${target}\`;
}`,
  'prompt docs: способности подробно');

/* Реакции в генераторе описаний: база из detail */
patch('game-lab/tools/desc-from-ops.mjs',
  "const base = String(ability.desc || '').replace(/^\\s*реакция\\s*:\\s*/i, '');",
  "const base = String(ability.detail || ability.desc || '').replace(/^\\s*реакция\\s*:\\s*/i, '');",
  'desc generator: реакции из detail');

/* build-en: не тащить русское detail в английские файлы */
patch('game-lab/tools/build-en.mjs',
  "    copy.desc = capitalize(describe(ab, enCards));",
  "    copy.desc = capitalize(describe(ab, enCards));\n    delete copy.detail;",
  'build-en: удаление detail у способностей');
patch('game-lab/tools/build-en.mjs',
  "    copy.desc = capitalize(describeArtifact(a));\n    return copy;",
  "    copy.desc = capitalize(describeArtifact(a));\n    delete copy.detail;\n    return copy;",
  'build-en: удаление detail у артефактов');

console.log('правок: ' + edits);
