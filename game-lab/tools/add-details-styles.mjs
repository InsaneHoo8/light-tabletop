import fs from 'node:fs';

const p = 'game-lab/web/style.css';
let s = fs.readFileSync(p, 'utf8');

if (!s.includes('.card-block summary')) {
  s += `
/* сворачиваемые блоки на страницах персонажей и артефактов */
.card-block summary {
  cursor: pointer;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.6rem;
  padding: 0.6rem 0.8rem;
  border-radius: 8px;
  background: rgba(143, 211, 255, 0.08);
  list-style: none;
}

.card-block summary::-webkit-details-marker {
  display: none;
}

.card-block summary::before {
  content: '▸';
  color: var(--muted);
  margin-right: 0.4rem;
  transition: transform 0.15s ease;
}

.card-block details[open] summary::before,
.card-block[open] summary::before {
  content: '▾';
}

.card-block summary:hover,
.card-block summary:focus-visible {
  background: rgba(143, 211, 255, 0.18);
  outline: 2px solid rgba(143, 211, 255, 0.6);
  outline-offset: 2px;
}

.summary-title {
  font-size: 1.15rem;
  font-weight: 600;
}

.summary-sub {
  color: var(--muted);
  font-size: 0.95rem;
}

.card-body {
  padding: 0.8rem 0.2rem 0.2rem;
}
`;
  fs.writeFileSync(p, s, 'utf8');
  console.log('стили для сворачиваемых блоков добавлены');
} else {
  console.log('стили уже есть');
}
