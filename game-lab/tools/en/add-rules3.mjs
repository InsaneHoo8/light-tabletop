import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = "    [/^Психоз: (.+)\\.$/, 'Psychosis: $1.'],";

if (!s.includes(anchor)) throw new Error('не найдено правило психоза');
if (s.includes("Psychosis: $1 uses $2")) {
  console.log('уже есть');
} else {
  const neu = "    [/^Психоз: (.+) применяет (.+)\\.$/, 'Psychosis: $1 uses $2.'],\n" + anchor;
  s = s.replace(anchor, neu);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлено правило: психоз с применением');
}
