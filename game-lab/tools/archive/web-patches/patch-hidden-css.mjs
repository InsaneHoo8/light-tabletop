import fs from 'node:fs';

const p = 'game-lab/web/style.css';
let s = fs.readFileSync(p, 'utf8');

if (s.includes('#char-list[hidden]')) {
  console.log('правило уже есть');
} else {
  const block = [
    '',
    '/* скрытое должно быть скрыто, даже если задан display: flex */',
    '#char-list[hidden], #game[hidden], [hidden] {',
    '  display: none !important;',
    '}',
    ''
  ].join('\n');

  fs.writeFileSync(p, s.replace(/\s*$/, '\n') + block, 'utf8');
  console.log('правило скрытия добавлено');
}
