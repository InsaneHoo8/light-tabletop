import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = "    [/^(.+) наносит (.+) урона (.+)\\.$/, '$1 deals $2 damage to $3.'],\n";

const extra = anchor +
  "    [/^Метка контракта на (.+)\\.$/, 'Contract mark on $1.'],\n" +
  "    [/^Психоз: (.+) бьёт способностью «(.+)\"\\.$/, 'Psychosis: $1 hits with the ability \"$2\".'],\n" +
  "    [/^Психоз: (.+) бьёт способностью «(.+)\"\\u00bb\\.$/, 'Psychosis: $1 hits with the ability \"$2\".'],\n" +
  "    [/^Психоз: (.+)\\.$/, 'Psychosis: $1.'],\n";

if (s.includes('Метка контракта')) {
  console.log('уже есть');
} else {
  if (!s.includes(anchor)) throw new Error('не найдено место вставки');
  s = s.replace(anchor, extra);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлены правила метки и психоза');
}
