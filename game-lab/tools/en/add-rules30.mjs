import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (!s.includes('Gravitational trap weakens')) {
  const anchor = `  rules: [`;
  s = s.replace(anchor, `  rules: [
    [/^Гравитационная ловушка ослабла: (.+) снова может наносить урон\\.$/, 'Gravitational trap weakens: $1 can deal damage again.'],`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правило добавлено');
} else {
  console.log('уже есть');
}
