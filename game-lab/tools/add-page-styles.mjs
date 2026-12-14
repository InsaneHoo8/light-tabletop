import fs from 'node:fs';

const p = 'game-lab/web/style.css';
let s = fs.readFileSync(p, 'utf8');

if (!s.includes('.card-block')) {
  s += `
/* страницы справочников: персонажи и артефакты */
.card-block {
  margin: 0 0 2.2rem;
  padding-bottom: 1.2rem;
  border-bottom: 1px solid rgba(170, 178, 196, 0.25);
}

.card-block h2 {
  margin-bottom: 0.2rem;
}

.card-block .muted {
  margin-top: 0;
  color: var(--muted);
}

.pages-table {
  width: 100%;
  border-collapse: collapse;
  margin: 0.6rem 0 1rem;
}

.pages-table caption {
  text-align: left;
  color: var(--muted);
  padding-bottom: 0.3rem;
}

.pages-table th,
.pages-table td {
  text-align: left;
  padding: 0.35rem 0.6rem;
  border-bottom: 1px solid rgba(170, 178, 196, 0.2);
  vertical-align: top;
}

.pages-table thead th {
  color: var(--muted);
  font-weight: 600;
}

.pages-list {
  margin: 0.4rem 0 1rem;
  padding-left: 1.3rem;
}

.pages-list li {
  margin-bottom: 0.45rem;
}
`;
  fs.writeFileSync(p, s, 'utf8');
  console.log('стили для страниц добавлены');
} else {
  console.log('стили уже есть');
}
