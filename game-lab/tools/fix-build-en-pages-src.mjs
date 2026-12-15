import fs from 'node:fs';

const p = 'game-lab/tools/build-en.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `htmlEn = htmlEn.replace(/\\?v=[^"]*/g, '?v=' + stampEn);`;

const neu = `htmlEn = htmlEn.replace(/\\?v=[^"]*/g, '?v=' + stampEn);

/* скрипт чтения с клавиатуры мог пострадать при переводе: возвращаем корректный адрес */
htmlEn = htmlEn.replace(/<script src="pages-nav[^"]*"><\\/script>/g,
  '<script src="pages-nav.js?v=' + stampEn + '"></script>');`;

if (!s.includes(old)) throw new Error('не найдено место штамповки версии в build-en');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('build-en: адрес pages-nav.js исправляется');
