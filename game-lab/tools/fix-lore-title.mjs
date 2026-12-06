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

/* заголовок документа не дублируем: на странице уже есть свой */
rep(`function prepareRulesEn(md) {`,
  `function stripTitle(md) {
  return md.replace(/\\r\\n/g, '\\n').replace(/^#\\s+[^\\n]*\\n+/, '');
}

function prepareRulesEn(md) {`,
  'функция снятия заголовка');

rep(`  body: mdToHtml(loreRu),`, `  body: mdToHtml(stripTitle(loreRu)),`, 'лор без повтора заголовка (русский)');
rep(`  body: mdToHtml(loreEn),`, `  body: mdToHtml(stripTitle(loreEn)),`, 'лор без повтора заголовка (английский)');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
