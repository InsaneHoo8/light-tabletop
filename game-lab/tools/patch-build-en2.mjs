import fs from 'node:fs';

const p = 'game-lab/tools/build-en.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = "htmlEn = htmlEn.replace('<html lang=\"ru\">', '<html lang=\"en\">');";
if (!s.includes(anchor)) throw new Error('не найден перевод языка страницы');

const add = `/* ссылки на английские разделы */
htmlEn = htmlEn.replace(/href="rules\\.html"/g, 'href="rules-en.html"');
htmlEn = htmlEn.replace(/href="lore\\.html"/g, 'href="lore-en.html"');
`;

if (!s.includes('rules-en.html')) {
  s = s.replace(anchor, add + anchor);
  fs.writeFileSync(p, s, 'utf8');
  console.log('сборка: английские ссылки на разделы');
} else {
  console.log('уже есть');
}
