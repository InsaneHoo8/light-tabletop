import fs from 'node:fs';
const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
if (!s.includes('Drunk trajectory: lethal damage cancelled.')) {
  const anchor = `  rules: [`;
  s = s.replace(anchor, anchor + `\n    [/^Пьяная траектория: смертельный урон отменён\\.$/, 'Drunk trajectory: lethal damage cancelled.'],`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('EN правило смертельного урона Пьяной траектории добавлено');
} else {
  console.log('уже есть');
}
