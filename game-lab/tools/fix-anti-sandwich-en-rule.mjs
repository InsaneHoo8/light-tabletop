import fs from 'node:fs';
const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
if (!s.includes('Anti-sandwich: +$1 damage.')) {
  const anchor = `  rules: [`;
  s = s.replace(anchor, anchor + `\n    [/^Анти-бутерброд: урон \\+(\\d+)\\.$/, 'Anti-sandwich: +$1 damage.'],`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('EN правило анти-бутерброда добавлено');
} else console.log('уже есть');
