import fs from 'node:fs';

const p = 'game-lab/tools/gen-web-pages.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Импорт генератора английских описаний */
rep(`const enCards = (await import('../i18n/en-cards.js')).default;`,
  `const enCards = (await import('../i18n/en-cards.js')).default;
const { describe, describeArtifact } = await import('./en/desc-en.mjs');`,
  'генератор описаний');

/* 2. Названия и описания способностей по правильным ключам */
rep(`      const an = lang === 'en' ? (enCards.abilities[c.id + ':' + a.id] ? enCards.abilities[c.id + ':' + a.id].name : a.name) : a.name;
      const ad = lang === 'en' ? (enCards.abilities[c.id + ':' + a.id] ? enCards.abilities[c.id + ':' + a.id].desc : a.desc) : a.desc;`,
  `      const an = lang === 'en' ? (enCards.abilities[a.id] || a.name) : a.name;
      const ad = lang === 'en' ? (describe(a, enCards) || a.desc) : a.desc;`,
  'способности: ключи');

/* 3. Артефакты: название строкой, описание через генератор */
rep(`      const an = lang === 'en' ? (enCards.artifacts[a.id] ? enCards.artifacts[a.id].name : a.name) : a.name;
      const ad = lang === 'en' ? (enCards.artifacts[a.id] ? enCards.artifacts[a.id].desc : a.desc) : a.desc;`,
  `      const an = lang === 'en' ? (enCards.artifacts[a.id] || a.name) : a.name;
      const ad = lang === 'en' ? (describeArtifact(a) || a.desc) : a.desc;`,
  'артефакты: ключи');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
