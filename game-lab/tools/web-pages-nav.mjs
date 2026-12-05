import fs from 'node:fs';

/* 1. Ссылки под названием игры */
const ip = 'game-lab/web/index.html';
let h = fs.readFileSync(ip, 'utf8').replace(/\r\n/g, '\n');

const titleMatch = h.match(/<h1>[\s\S]*?<\/h1>/);
if (!titleMatch) throw new Error('не найден заголовок игры');

if (!h.includes('class="pages-links"')) {
  const nav = `

    <nav class="pages-links" aria-label="Разделы игры">
      <a href="rules.html">Правила игры</a>
      <a href="lore.html">История миров</a>
    </nav>`;

  h = h.replace(titleMatch[0], titleMatch[0] + nav);
  fs.writeFileSync(ip, h, 'utf8');
  console.log('index: добавлены две ссылки под названием');
}

/* 2. Стили для ссылок и страниц */
const cp = 'game-lab/web/style.css';
let css = fs.readFileSync(cp, 'utf8');

if (!css.includes('.pages-links')) {
  css += `

/* ссылки под названием игры */
.pages-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 0.25rem 0 1rem;
  justify-content: center;
}

.pages-links a {
  color: #8fd3ff;
  text-decoration: underline;
  font-size: 1.05rem;
  padding: 0.2rem 0.4rem;
}

.pages-links a:focus {
  outline: 3px solid #8fd3ff;
  outline-offset: 2px;
}

/* отдельные страницы: правила и лор */
.pages-nav,
.pages-back {
  margin: 1rem 0;
}

.pages-nav a,
.pages-back a {
  color: #8fd3ff;
  text-decoration: underline;
}

.pages {
  max-width: 46rem;
  margin: 0 auto 4rem;
  line-height: 1.6;
}

.pages h1 {
  font-size: 1.8rem;
  margin-bottom: 0.4rem;
}

.pages h2 {
  margin-top: 1.6rem;
  font-size: 1.3rem;
}

.pages ul {
  margin: 0.5rem 0 0.9rem 1.2rem;
}

.pages li {
  margin-bottom: 0.3rem;
}
`;
  fs.writeFileSync(cp, css, 'utf8');
  console.log('стили: ссылки и страницы');
}
