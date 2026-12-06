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

/* страница получает параметры языка и навигации */
rep(`function page(title, intro, body, backHref) {
  return \`<!DOCTYPE html>`, `function page(title, intro, body, backHref, opts) {
  const o = opts || {};
  const lang = o.lang || 'ru';
  const backText = o.backText || '← Назад к игре';
  const homeHref = o.homeHref || 'index.html';
  const otherHref = o.otherHref || '';
  const otherText = o.otherText || '';

  const other = otherHref
    ? \`
<nav class="lang-switch"\${lang === 'en' ? ' lang="ru"' : ' lang="en"'}>
  <a href="\${otherHref}"\${lang === 'en' ? ' hreflang="ru" lang="ru"' : ' hreflang="en" lang="en"'}>\\u005C\${otherText}</a>
</nav>
\`
    : '';

  return \`<!DOCTYPE html>`, 'параметры страницы');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
