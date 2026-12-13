import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `  rules: [
    [/^Ваш ход, круг (\\d+)\\.$/, 'Your turn, round $1.'],`;
const neu = `  rules: [
    [/^Щит (.+): (\\d+) из (\\d+)\\.$/, 'Shield of $1: $2 of $3.'],
    [/^Ваш ход, круг (\\d+)\\.$/, 'Your turn, round $1.'],`;

if (!s.includes(anchor)) throw new Error('не найдено начало правил');
if (s.includes("Shield of $1")) {
  console.log('правило щита уже есть');
} else {
  s = s.replace(anchor, neu);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правило щита добавлено');
}
