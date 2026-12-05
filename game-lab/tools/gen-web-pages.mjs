/* Собирает страницы «Правила игры» и «История миров» из markdown-документов.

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

function page(title, intro, body, backHref) {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} — Война за Сосиску</title>
<link rel="stylesheet" href="style.css?v=pages">
</head>
<body>
<nav class="pages-nav">
  <a href="${backHref}">← Назад к игре</a>
</nav>

<main class="pages">
  <h1>${esc(title)}</h1>
  <p class="sub">${esc(intro)}</p>
  <p id="announce" role="status" aria-live="polite" class="visually-hidden"></p>
${body}
  <p class="pages-back"><a href="${backHref}">← Назад к игре</a></p>
</main>
</body>
</html>
`;
}

const rulesMd = fs.readFileSync('game-lab/docs/Промты для нейронки/Правила и механики — всё.md', 'utf8');
const loreMd = fs.readFileSync('game-lab/docs/Мир и лор/История миров.md', 'utf8');

const rulesHtml = page(
  'Правила игры',
  'Всё, что нужно знать, чтобы провести партию: ресурсы, ход, артефакты, победа.',
  mdToHtml(rulesMd),
  'index.html'
);

const loreHtml = page(
  'История миров',
  'Откуда взялись четыре мира, зачем им Сосиска и почему они до сих пор не договорились.',
  mdToHtml(loreMd),
  'index.html'
);

fs.writeFileSync(path.join(OUT, 'rules.html'), rulesHtml, 'utf8');
fs.writeFileSync(path.join(OUT, 'lore.html'), loreHtml, 'utf8');

console.log('страницы собраны: rules.html и lore.html');
