import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const additions = {
  'Персонажи': 'Characters',
  'Артефакты': 'Artifacts'
};

const lastBrace = s.lastIndexOf('};');
if (lastBrace < 0) throw new Error('не найден конец словаря');

let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (s.includes("'" + ru + "'")) { console.log('уже есть: ' + ru); continue; }
  extra += "  '" + ru + "': '" + en + "',\n";
}

if (extra) {
  let head = s.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  s = head + extra + s.slice(lastBrace);
  fs.writeFileSync(p, s, 'utf8');
  console.log('переводы меню добавлены');
}

/* в английской версии ссылки должны вести на английские страницы */
const bp = 'game-lab/tools/build-en.mjs';
let b = fs.readFileSync(bp, 'utf8').replace(/\r\n/g, '\n');

if (!b.includes('characters-en.html')) {
  const anchor = `let htmlEn = translateSource(htmlSource, enUi, false);`;
  if (!b.includes(anchor)) throw new Error('не найдена сборка страницы');
  b = b.replace(anchor, anchor + `

/* ссылки на справочники: в английской версии — на английские страницы */
htmlEn = htmlEn
  .replace(/href="characters\\.html"/g, 'href="characters-en.html"')
  .replace(/href="artifacts\\.html"/g, 'href="artifacts-en.html"')
  .replace(/href="rules\\.html"/g, 'href="rules-en.html"')
  .replace(/href="lore\\.html"/g, 'href="lore-en.html"');`);
  fs.writeFileSync(bp, b, 'utf8');
  console.log('сборка: ссылки на английские страницы');
}
