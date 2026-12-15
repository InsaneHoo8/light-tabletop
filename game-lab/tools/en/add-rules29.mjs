import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (!s.includes('Everyone pays more')) {
  const anchor = `  rules: [`;
  s = s.replace(anchor, `  rules: [
    [/^Все платят больше и бьют слабее\\.$/, 'Everyone pays more and hits weaker.'],`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правило добавлено');
} else {
  console.log('уже есть');
}
