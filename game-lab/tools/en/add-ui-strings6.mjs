import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const key = 'Вас шантажируют: отдать ресурсы или получить шесть урона?';
const value = 'You are being blackmailed: hand over resources or take six damage?';

if (s.includes("'" + key + "'")) {
  console.log('уже есть');
} else {
  const lastBrace = s.lastIndexOf('};');
  if (lastBrace < 0) throw new Error('не найден конец словаря');
  let head = s.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  s = head + "  '" + key + "': '" + value + "',\n" + s.slice(lastBrace);
  fs.writeFileSync(p, s, 'utf8');
  console.log('перевод добавлен');
}
