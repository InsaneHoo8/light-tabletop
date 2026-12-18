import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
if (!s.includes('забирает (\\d+) энергии у')) {
  const anchor = `  rules: [`;
  s = s.replace(anchor, `  rules: [
    [/^(.+) забирает (\\d+) энергии у (.+)\\.$/, '$1 steals $2 energy from $3.'],`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правило кражи энергии добавлено');
} else {
  console.log('уже есть');
}
