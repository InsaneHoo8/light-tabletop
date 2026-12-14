import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const key = 'Этот выбор обязателен, отменить его нельзя.';
const value = 'This choice is required and cannot be cancelled.';

const lastBrace = s.lastIndexOf('};');
if (lastBrace < 0) throw new Error('не найден конец словаря');

if (s.includes("'" + key + "'")) {
  console.log('уже есть');
} else {
  let head = s.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  s = head + "  '" + key + "': '" + value + "',\n" + s.slice(lastBrace);
  fs.writeFileSync(p, s, 'utf8');
  console.log('перевод добавлен');
}
