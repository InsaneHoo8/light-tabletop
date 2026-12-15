import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (s.includes('Hype:')) {
  console.log('уже есть');
} else {
  const anchor = `  rules: [`;
  s = s.replace(anchor, `  rules: [
    [/^Хайп: Люся берёт артефакт\\.$/, 'Hype: Lyusya takes an artifact.'],
    [/^Хайп: рука артефактов полна\\.$/, 'Hype: artifact hand is full.'],`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правила Хайпа добавлены');
}
