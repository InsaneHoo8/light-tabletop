import fs from 'node:fs';

const ip = 'game-lab/web/index.html';
let h = fs.readFileSync(ip, 'utf8').replace(/\r\n/g, '\n');

if (!h.includes('class="lang-switch"')) {
  const anchor = '    <nav class="pages-links" aria-label="Разделы игры">';
  if (!h.includes(anchor)) throw new Error('не найден блок ссылок');

  const block = `    <nav class="lang-switch" aria-label="Язык интерфейса">
      <a href="index-en.html" hreflang="en" lang="en">English version</a>
    </nav>

`;
  h = h.replace(anchor, block + anchor);
  fs.writeFileSync(ip, h, 'utf8');
  console.log('index: ссылка на английскую версию');
}

const cp = 'game-lab/web/style.css';
let css = fs.readFileSync(cp, 'utf8');

if (!css.includes('.lang-switch')) {
  css += `

/* переключатель языка */
.lang-switch {
  margin: 0 0 0.5rem;
}

.lang-switch a {
  color: #8fd3ff;
  text-decoration: underline;
  font-size: 0.95rem;
}

.lang-switch a:focus {
  outline: 3px solid #8fd3ff;
  outline-offset: 2px;
}
`;
  fs.writeFileSync(cp, css, 'utf8');
  console.log('стили: переключатель языка');
}
