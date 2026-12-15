import fs from 'node:fs';

const p = 'game-lab/tools/build-en.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `var stampEn = Date.now().toString(36);`;
if (!s.includes(anchor)) throw new Error('нет метки версии');

if (!s.includes('style[^"]*')) {
  s = s.replace(anchor, anchor + `
/* ссылка на стиль могла пострадать при переводе знака вопроса */
htmlEn = htmlEn.replace(/<link rel="stylesheet" href="style[^"]*">/g,
  '<link rel="stylesheet" href="style.css?v=' + stampEn + '">');`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('build-en: ссылка на стиль исправляется');
} else {
  console.log('уже есть');
}
