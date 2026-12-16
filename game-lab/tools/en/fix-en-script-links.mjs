import fs from 'node:fs';

const p = 'game-lab/tools/build-en.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (!s.includes('bundle-en.js?v=')) {
  const anchor = `htmlEn = htmlEn.replace(/<script src="pages-nav[^"]*"><\\/script>/g,
  '<script src="pages-nav.js?v=' + stampEn + '"></script>');`;
  if (!s.includes(anchor)) throw new Error('не найден блок pages-nav в build-en');
  const neu = anchor + `

/* основные скрипты тоже могли пострадать от перевода знака вопроса */
htmlEn = htmlEn.replace(/<script src="bundle[^"]*"><\\/script>/g,
  '<script src="bundle-en.js?v=' + stampEn + '"></script>');
htmlEn = htmlEn.replace(/<script src="app[^"]*"><\\/script>/g,
  '<script src="app-en.js?v=' + stampEn + '"></script>');`;
  s = s.replace(anchor, neu);
  fs.writeFileSync(p, s, 'utf8');
  console.log('build-en: адреса основных скриптов исправляются');
} else {
  console.log('уже есть');
}
