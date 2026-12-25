/* Собирает страницы «Правила» и «Лор» на русском и английском.

   node game-lab/tools/gen-web-pages.mjs
*/

import fs from 'node:fs';
import path from 'node:path';

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const D = require('../arena/cards.js');

const OUT = 'game-lab/web';

function esc(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* Простейший markdown: заголовки, списки, абзацы, жирный текст. */
function mdToHtml(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let inList = false;

  function closeList() {
    if (inList) { out.push('</ul>'); inList = false; }
  }

  function inline(text) {
    return esc(text).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  for (const raw of lines) {
    const line = raw.trimEnd();

    if (!line.trim()) { closeList(); continue; }

    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      closeList();
      const level = heading[1].length === 1 ? 2 : heading[1].length;
      out.push('<h' + level + '>' + inline(heading[2]) + '</h' + level + '>');
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push('<li>' + inline(line.replace(/^[-*]\s+/, '')) + '</li>');
      continue;
    }

    closeList();
    out.push('<p>' + inline(line) + '</p>');
  }

  closeList();
  return out.join('\n');
}

function page(cfg) {
  const alt = cfg.otherHref
    ? '\n<nav class="lang-switch"><a href="' + cfg.otherHref + '" hreflang="' + cfg.otherLang +
      '" lang="' + cfg.otherLang + '">' + esc(cfg.otherText) + '</a></nav>\n'
    : '';

  return `<!DOCTYPE html>
<html lang="${cfg.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(cfg.title)} — ${esc(cfg.gameTitle)}</title>
<link rel="stylesheet" href="style.css?v=pages">
</head>
<body>
<nav class="pages-nav">
  <a href="${cfg.backHref}">${esc(cfg.backText)}</a>
</nav>
${alt}
<main class="pages">
  <h1>${esc(cfg.title)}</h1>
  <p id="announce" role="status" aria-live="polite" class="visually-hidden"></p>
${cfg.body}
  <p class="pages-back"><a href="${cfg.backHref}">${esc(cfg.backText)}</a></p>
</main>
<script src="pages-nav.js?v=6"></script>
</body>
</html>
`;
}

const rulesRu = fs.readFileSync('game-lab/docs/Промты для нейронки/Правила и механики — всё.md', 'utf8');
const rulesEn = fs.readFileSync('game-lab/tools/en/rules-en.md', 'utf8');
const enCards = (await import('../i18n/en-cards.js')).default;
const { describe, describeArtifact } = await import('./en/desc-en.mjs');

const loreRu = fs.readFileSync('game-lab/docs/Мир и лор/История миров.md', 'utf8');
const loreEn = fs.readFileSync('game-lab/docs/Мир и лор/History of the Worlds.md', 'utf8');

function prepareRules(md) {
  let text = md.replace(/\r\n/g, '\n');

  text = text.replace(/^#\s+[^\n]*\n+/, '');
  text = text.replace(/^[^\n#][^\n]*\n+/, '');

  const newSection = [
    '## Характеристики персонажей',
    '',
    'У каждого персонажа в карточке шесть чисел, и каждое что-то решает.',
    '',
    '- **Здоровье** — сколько урона персонаж выдерживает. Ноль означает выбывание.',
    '- **Урон обычной атаки** — сколько здоровья наносит обычная атака.',
    '- **Энергия** — тратится на свои способности.',
    '- **Менталка** — тратится на артефакты чужих миров. Свои артефакты бесплатны.',
    '- **Объём щита** — максимальное количество единиц щита, которое может получить персонаж.',
    '- **Лимит способностей в руке** — сколько карт персонаж берёт при сборе руки и сколько может держать.',
    '',
    ''
  ].join('\n');

  text = text.replace(/## Три шкалы\n[\s\S]*?(?=\n## )/, newSection);

  return text;
}

function stripTitle(md) {
  return md.replace(/\r\n/g, '\n').replace(/^#\s+[^\n]*\n+/, '');
}

function prepareRulesEn(md) {
  let text = md.replace(/\r\n/g, '\n');
  text = text.replace(/^#\s+[^\n]*\n+/, '');
  text = text.replace(/^[^\n#][^\n]*\n+/, '');
  return text;
}

fs.writeFileSync(path.join(OUT, 'rules.html'), page({
  lang: 'ru',
  gameTitle: 'Война за Сосиску',
  title: 'Правила игры',
  body: mdToHtml(prepareRules(rulesRu)),
  backHref: 'index.html',
  backText: '← Назад к игре',
  otherHref: 'rules-en.html',
  otherLang: 'en',
  otherText: 'English version'
}), 'utf8');

fs.writeFileSync(path.join(OUT, 'rules-en.html'), page({
  lang: 'en',
  gameTitle: 'War for the Sausage',
  title: 'Rules of the game',
  body: mdToHtml(prepareRulesEn(rulesEn)),
  backHref: 'index-en.html',
  backText: '← Back to the game',
  otherHref: 'rules.html',
  otherLang: 'ru',
  otherText: 'Русская версия'
}), 'utf8');

fs.writeFileSync(path.join(OUT, 'lore.html'), page({
  lang: 'ru',
  gameTitle: 'Война за Сосиску',
  title: 'История миров',
  body: mdToHtml(stripTitle(loreRu)),
  backHref: 'index.html',
  backText: '← Назад к игре',
  otherHref: 'lore-en.html',
  otherLang: 'en',
  otherText: 'English version'
}), 'utf8');

fs.writeFileSync(path.join(OUT, 'lore-en.html'), page({
  lang: 'en',
  gameTitle: 'War for the Sausage',
  title: 'History of the Worlds',
  body: mdToHtml(stripTitle(loreEn)),
  backHref: 'index-en.html',
  backText: '← Back to the game',
  otherHref: 'lore.html',
  otherLang: 'ru',
  otherText: 'Русская версия'
}), 'utf8');

/* ---------- персонажи ---------- */
function charactersBody(lang) {
  const out = [];
  const worldsFilter = D.WORLDS;

  for (const c of D.CHARACTERS) {
    const name = lang === 'en' ? (enCards.characters[c.id].full || c.full) : c.full;
    const passive = lang === 'en' ? (enCards.characters[c.id].passive || c.passive) : c.passive;
    const lore = lang === 'en' ? (enCards.characters[c.id].text || '') : c.text;
    const world = lang === 'en' ? enCards.worlds[c.world] : worldsFilter[c.world];

    out.push('<details class="card-block">');
    out.push('<summary><span class="summary-title">' + esc(name) + '</span>' +
      '<span class="summary-sub">' + esc(world) + '</span></summary>');
    out.push('<div class="card-body">');

    out.push('<table class="pages-table">');
    out.push('<caption>' + (lang === 'en' ? 'Stats' : 'Характеристики') + '</caption>');
    out.push('<tbody>');
    const rows = lang === 'en'
      ? [['Health', c.hp], ['Basic attack damage', c.dmg], ['Mental', c.mental], ['Energy', c.mana],
         ['Abilities in hand', c.handLimit], ['Shield cap', c.shieldCap]]
      : [['Здоровье', c.hp], ['Урон обычной атаки', c.dmg], ['Менталка', c.mental], ['Энергия', c.mana],
         ['Способностей в руке', c.handLimit], ['Предел щита', c.shieldCap]];

    for (const [label, value] of rows) {
      out.push('<tr><th scope="row">' + esc(String(label)) + '</th><td>' + esc(String(value)) + '</td></tr>');
    }
    out.push('</tbody></table>');

    out.push('<h3>' + (lang === 'en' ? 'Passive' : 'Пассивка') + '</h3>');
    out.push('<p>' + esc(passive) + '</p>');

    out.push('<h3>' + (lang === 'en' ? 'Abilities' : 'Способности') + '</h3>');
    out.push('<ul class="pages-list">');
    for (const a of c.abilities) {
      const an = lang === 'en' ? (enCards.abilities[a.id] || a.name) : a.name;
      const ad = lang === 'en' ? (describe(a, enCards) || a.desc) : (a.detail || a.desc);
      const costWord = function (n) {
        const abs = Math.abs(n) % 100;
        const last = abs % 10;
        if (abs > 10 && abs < 20) return 'энергии';
        if (last === 1) return 'энергию';
        if (last >= 2 && last <= 4) return 'энергии';
        return 'энергии';
      };
      const cost = lang === 'en'
        ? 'spends ' + a.cost + ' energy'
        : 'расходует ' + a.cost + ' ' + costWord(a.cost);
      out.push('<li><strong>' + esc(an) + '</strong> — ' + esc(cost) + '. ' + esc(ad) + '</li>');
    }
    out.push('</ul>');

    out.push('<h3>' + (lang === 'en' ? 'Lore' : 'История') + '</h3>');
    out.push('<p>' + esc(lore) + '</p>');
    out.push('</div>');
    out.push('</details>');
  }

  return out.join('\n');
}

/* ---------- артефакты ---------- */
function artifactsBody(lang) {
  const out = [];

  for (const [worldId, worldName] of Object.entries(D.WORLDS)) {
    const title = lang === 'en' ? enCards.worlds[worldId] : worldName;
    out.push('<details class="card-block">');
    out.push('<summary><span class="summary-title">' + esc(title) + '</span></summary>');
    out.push('<div class="card-body">');
    out.push('<table class="pages-table">');
    out.push('<caption>' + (lang === 'en' ? 'Artifacts of this world' : 'Артефакты этого мира') + '</caption>');
    out.push('<thead><tr><th scope="col">' + (lang === 'en' ? 'Artifact' : 'Артефакт') + '</th><th scope="col">' +
      (lang === 'en' ? 'Mental cost' : 'Цена в менталке') + '</th><th scope="col">' +
      (lang === 'en' ? 'Effect' : 'Эффект') + '</th></tr></thead>');
    out.push('<tbody>');

    for (const a of D.ARTIFACTS.filter(function (x) { return x.world === worldId; })) {
      const an = lang === 'en' ? (enCards.artifacts[a.id] || a.name) : a.name;
      const ad = lang === 'en' ? (describeArtifact(a) || a.desc) : (a.detail || a.desc);
      out.push('<tr><th scope="row">' + esc(an) + '</th><td>' + esc(String(a.cost)) + '</td><td>' + esc(ad) + '</td></tr>');
    }

    out.push('</tbody></table>');
    out.push('</div>');
    out.push('</details>');
  }

  return out.join('\n');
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

console.log('страницы собраны: rules, lore, characters, artifacts — на двух языках');
