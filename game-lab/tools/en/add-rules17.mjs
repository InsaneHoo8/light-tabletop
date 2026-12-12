import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `  rules: [`;
if (!s.includes('cannot take artifacts')) {
  const extra =
    `  rules: [
    [/^Запрет брать артефакты из колоды\\.$/, 'Taking artifacts from the deck is banned.'],
    [/^Запрет: способности от (\\d+), артефакты от (\\d+)\\.$/, 'Ban: abilities from $1, artifacts from $2.'],
`;
  s = s.replace(anchor, extra);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правила добавлены');
} else {
  console.log('уже есть');
}
