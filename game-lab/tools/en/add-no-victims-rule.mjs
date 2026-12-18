import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
if (!s.includes('No one to hit')) {
  const anchor = `  rules: [`;
  s = s.replace(anchor, `  rules: [
    [/^Бить некого: срабатывает вариант с уроном и кражей\\.$/, 'No one to hit: the damage-and-theft variant triggers.'],`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('перевод добавлен');
} else {
  console.log('уже есть');
}
