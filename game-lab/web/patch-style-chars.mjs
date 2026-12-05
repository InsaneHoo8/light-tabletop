import fs from 'node:fs';

const p = 'game-lab/web/style.css';
let s = fs.readFileSync(p, 'utf8');

if (s.includes('button.char')) {
  console.log('стили уже есть');
} else {
  const block = [
    '',
    '/* список персонажей: каждая кнопка на всю ширину, легко попасть мышью */',
    '.chars { border: 1px solid var(--line); border-radius: 0.5rem; padding: 0.6rem 0.9rem; }',
    '.chars legend { color: var(--muted); padding: 0 0.4rem; }',
    '#char-list { display: flex; flex-direction: column; gap: 0.3rem; }',
    'button.char {',
    '  text-align: left;',
    '  width: 100%;',
    '  padding: 0.45rem 0.7rem;',
    '  background: #1d2230;',
    '}',
    "button.char[aria-checked='true'] {",
    '  border-color: var(--accent);',
    '  background: #262d40;',
    '  font-weight: 600;',
    '}',
    '.opts { border: 1px solid var(--line); border-radius: 0.5rem; padding: 0.6rem 0.9rem; }',
    '.opts label { display: inline-block; padding: 0.3rem 0; }',
    ''
  ].join('\n');

  fs.writeFileSync(p, s.replace(/\s*$/, '\n') + block, 'utf8');
  console.log('стили списка добавлены');
}
