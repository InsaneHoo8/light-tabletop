/* Добавляет страницы «Персонажи» и «Артефакты» в генератор страниц. */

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

/* 1. Импорт данных игры и английского словаря */
rep(`const OUT = 'game-lab/web';`,
  `import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const D = require('../arena/cards.js');

const OUT = 'game-lab/web';`,
  'данные игры');

rep(`const loreRu = fs.readFileSync('game-lab/docs/Мир и лор/История миров.md', 'utf8');`,
  `const enCards = (await import('../i18n/en-cards.js')).default;

const loreRu = fs.readFileSync('game-lab/docs/Мир и лор/История миров.md', 'utf8');`,
  'английский словарь');

/* 2. Сборка HTML для персонажей и артефактов */
rep(`console.log('страницы собраны: rules.html, rules-en.html, lore.html, lore-en.html');`,
  `/* ---------- персонажи ---------- */
function charactersBody(lang) {
  const out = [];
  const worldsFilter = D.WORLDS;

  for (const c of D.CHARACTERS) {
    const name = lang === 'en' ? (enCards.characters[c.id].full || c.full) : c.full;
    const passive = lang === 'en' ? (enCards.characters[c.id].passive || c.passive) : c.passive;
    const lore = lang === 'en' ? (enCards.characters[c.id].text || '') : c.text;
    const world = lang === 'en' ? enCards.worlds[c.world] : worldsFilter[c.world];

    out.push('<section class="card-block">');
    out.push('<h2>' + esc(name) + '</h2>');
    out.push('<p class="muted">' + esc(world) + '</p>');

    out.push('<table class="pages-table">');
    out.push('<caption>' + (lang === 'en' ? 'Stats' : 'Характеристики') + '</caption>');
    out.push('<tbody>');
    const rows = lang === 'en'
      ? [['Health', c.hp], ['Basic attack damage', c.dmg], ['Mental', c.mental], ['Energy', c.mana],
         ['Abilities in hand', c.handLimit], ['Shield cap', c.shieldCap], ['Artifact limit', c.artifactLimit === 999 ? '—' : c.artifactLimit]]
      : [['Здоровье', c.hp], ['Урон обычной атаки', c.dmg], ['Менталка', c.mental], ['Энергия', c.mana],
         ['Способностей в руке', c.handLimit], ['Предел щита', c.shieldCap], ['Лимит артефактов', c.artifactLimit === 999 ? '—' : c.artifactLimit]];

    for (const [label, value] of rows) {
      out.push('<tr><th scope="row">' + esc(String(label)) + '</th><td>' + esc(String(value)) + '</td></tr>');
    }
    out.push('</tbody></table>');

    out.push('<h3>' + (lang === 'en' ? 'Passive' : 'Пассивка') + '</h3>');
    out.push('<p>' + esc(passive) + '</p>');

    out.push('<h3>' + (lang === 'en' ? 'Abilities' : 'Способности') + '</h3>');
    out.push('<ul class="pages-list">');
    for (const a of c.abilities) {
      const an = lang === 'en' ? (enCards.abilities[c.id + ':' + a.id] ? enCards.abilities[c.id + ':' + a.id].name : a.name) : a.name;
      const ad = lang === 'en' ? (enCards.abilities[c.id + ':' + a.id] ? enCards.abilities[c.id + ':' + a.id].desc : a.desc) : a.desc;
      const cost = lang === 'en' ? 'energy ' + a.cost : a.cost + ' энергии';
      out.push('<li><strong>' + esc(an) + '</strong> — ' + esc(cost) + '. ' + esc(ad) + '</li>');
    }
    out.push('</ul>');

    out.push('<h3>' + (lang === 'en' ? 'Lore' : 'История') + '</h3>');
    out.push('<p>' + esc(lore) + '</p>');
    out.push('</section>');
  }

  return out.join('\\n');
}

/* ---------- артефакты ---------- */
function artifactsBody(lang) {
  const out = [];

  for (const [worldId, worldName] of Object.entries(D.WORLDS)) {
    const title = lang === 'en' ? enCards.worlds[worldId] : worldName;
    out.push('<section class="card-block">');
    out.push('<h2>' + esc(title) + '</h2>');
    out.push('<table class="pages-table">');
    out.push('<caption>' + (lang === 'en' ? 'Artifacts of this world' : 'Артефакты этого мира') + '</caption>');
    out.push('<thead><tr><th scope="col">' + (lang === 'en' ? 'Artifact' : 'Артефакт') + '</th><th scope="col">' +
      (lang === 'en' ? 'Mental cost' : 'Цена в менталке') + '</th><th scope="col">' +
      (lang === 'en' ? 'Effect' : 'Эффект') + '</th></tr></thead>');
    out.push('<tbody>');

    for (const a of D.ARTIFACTS.filter(function (x) { return x.world === worldId; })) {
      const an = lang === 'en' ? (enCards.artifacts[a.id] ? enCards.artifacts[a.id].name : a.name) : a.name;
      const ad = lang === 'en' ? (enCards.artifacts[a.id] ? enCards.artifacts[a.id].desc : a.desc) : a.desc;
      out.push('<tr><th scope="row">' + esc(an) + '</th><td>' + esc(String(a.cost)) + '</td><td>' + esc(ad) + '</td></tr>');
    }

    out.push('</tbody></table>');
    out.push('</section>');
  }

  return out.join('\\n');
}

fs.writeFileSync(path.join(OUT, 'characters.html'), page({
  lang: 'ru',
  gameTitle: 'Война за Сосиску',
  title: 'Персонажи',
  body: charactersBody('ru'),
  backHref: 'index.html',
  backText: '← Назад к игре',
  otherHref: 'characters-en.html',
  otherLang: 'en',
  otherText: 'English version'
}), 'utf8');

fs.writeFileSync(path.join(OUT, 'characters-en.html'), page({
  lang: 'en',
  gameTitle: 'War for the Sausage',
  title: 'Characters',
  body: charactersBody('en'),
  backHref: 'index-en.html',
  backText: '← Back to the game',
  otherHref: 'characters.html',
  otherLang: 'ru',
  otherText: 'Русская версия'
}), 'utf8');

fs.writeFileSync(path.join(OUT, 'artifacts.html'), page({
  lang: 'ru',
  gameTitle: 'Война за Сосиску',
  title: 'Артефакты',
  body: artifactsBody('ru'),
  backHref: 'index.html',
  backText: '← Назад к игре',
  otherHref: 'artifacts-en.html',
  otherLang: 'en',
  otherText: 'English version'
}), 'utf8');

fs.writeFileSync(path.join(OUT, 'artifacts-en.html'), page({
  lang: 'en',
  gameTitle: 'War for the Sausage',
  title: 'Artifacts',
  body: artifactsBody('en'),
  backHref: 'index-en.html',
  backText: '← Back to the game',
  otherHref: 'artifacts.html',
  otherLang: 'ru',
  otherText: 'Русская версия'
}), 'utf8');

console.log('страницы собраны: rules, lore, characters, artifacts — на двух языках');`,
  'генерация страниц');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
