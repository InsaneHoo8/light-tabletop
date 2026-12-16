import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (!s.includes("'Состояния персонажей'")) {
  const lastBrace = s.lastIndexOf('};');
  let head = s.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  s = head + "  'Состояния персонажей': 'Character states',\n" + s.slice(lastBrace);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлен перевод заголовка состояний');
} else {
  console.log('уже есть');
}
