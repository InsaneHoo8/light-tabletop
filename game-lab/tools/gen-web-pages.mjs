/* Собирает страницы «Правила» и «Лор» на русском и английском.

   node game-lab/tools/gen-web-pages.mjs
*/

import fs from 'node:fs';
import path from 'node:path';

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
</body>
</html>
`;
}

const rulesRu = fs.readFileSync('game-lab/docs/Промты для нейронки/Правила и механики — всё.md', 'utf8');
const rulesEn = fs.readFileSync('game-lab/tools/en/rules-en.md', 'utf8');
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

console.log('страницы собраны: rules.html, rules-en.html, lore.html, lore-en.html');
