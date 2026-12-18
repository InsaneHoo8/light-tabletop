import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const key = '<td colspan="9">Состояния: ';
if (!s.includes(key)) {
  const lastBrace = s.lastIndexOf('};');
  let head = s.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  s = head + "  '" + key + "': '<td colspan=\"9\">States: ',\n" + s.slice(lastBrace);
  fs.writeFileSync(p, s, 'utf8');
  console.log('перевод строки состояний добавлен');
} else {
  console.log('уже есть');
}
