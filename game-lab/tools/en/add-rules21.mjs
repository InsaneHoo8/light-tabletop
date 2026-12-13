import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `  rules: [
    [/^Щит (.+): (\\d+) из (\\d+)\\.$/, 'Shield of $1: $2 of $3.'],`;
const neu = `  rules: [
    [/^Щит (.+): (\\d+) из (\\d+)\\.$/, 'Shield of $1: $2 of $3.'],
    [/^Abilities: нет\\.$/, 'Abilities: none.'],`;

if (s.includes("'Abilities: none.'")) {
  console.log('уже есть');
} else {
  if (!s.includes(anchor)) throw new Error('не найдено начало правил');
  s = s.replace(anchor, neu);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правило добавлено');
}
