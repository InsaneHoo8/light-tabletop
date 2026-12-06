import fs from 'node:fs';

const p = 'game-lab/tools/build-en.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const oldTitle = "htmlEn = htmlEn.replace(/<title>([^<]*)<\\/title>/, '<title>War for the Sausage</title>');";
if (!s.includes(oldTitle)) throw new Error('не найдена замена заголовка');

const newTitle = oldTitle + `
/* обратная ссылка на русскую версию */
htmlEn = htmlEn.replace(
  /<a href="index-en\\.html" hreflang="en" lang="en">[^<]*<\\/a>/,
  '<a href="index.html" hreflang="ru" lang="ru">Русская версия</a>'
);`;

s = s.replace(oldTitle, newTitle);

const oldCheck = "    if (cyrillic.test(line)) leftovers.push(file + ':' + (i + 1) + ': ' + line.trim().slice(0, 90));";
if (!s.includes(oldCheck)) throw new Error('не найдена проверка кириллицы');

s = s.replace(oldCheck, "    if (line.indexOf('lang=\"ru\"') >= 0) return;\n" + oldCheck);

fs.writeFileSync(p, s, 'utf8');
console.log('сборка: обратная ссылка и исключение для русской подписи');
