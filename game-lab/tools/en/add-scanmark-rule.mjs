import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const key = 'аналитический скан \\(наложил';
if (!s.includes(key)) {
  const anchor = `  rules: [`;
  s = s.replace(anchor, anchor + `\n    [/^(.+): аналитический скан \\(наложил (.+)\\)\\.$/, '$1: analytical scan (applied by $2).'],`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правило scanMark добавлено');
} else {
  console.log('уже есть');
}
