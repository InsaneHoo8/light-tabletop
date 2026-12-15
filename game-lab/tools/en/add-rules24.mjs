import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (s.includes('Hand is full: abilities beyond the limit are not returned')) {
  console.log('уже есть');
} else {
  const anchor = `  rules: [
    [/^Щит (.+): (\\d+) из (\\d+)\\.$/, 'Shield of $1: $2 of $3.'],`;
  if (!s.includes(anchor)) throw new Error('не найдено начало правил');
  s = s.replace(anchor, `  rules: [
    [/^Рука заполнена: способности сверх лимита не возвращаются\\.$/, 'Hand is full: abilities beyond the limit are not returned.'],
    [/^Рука заполнена: способности не берутся\\.$/, 'Hand is full: no abilities are taken.'],
    [/^Щит (.+): (\\d+) из (\\d+)\\.$/, 'Shield of $1: $2 of $3.'],`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правила добавлены');
}
