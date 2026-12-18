import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const additions = [
  `    [/^Сначала выберите, кому направить урон\\.$/, 'First choose who receives the damage.'],`,
  `    [/^Эту цель выбрать нельзя\\.$/, 'You cannot choose this target.'],`
];
let add = '';
for (const line of additions) {
  const key = line.split('/^')[1].split('/,')[0];
  if (s.includes(key)) { console.log('уже есть: ' + key); continue; }
  add += line + '\n';
}
if (add) {
  const anchor = `  rules: [`;
  s = s.replace(anchor, anchor + '\n' + add);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правила добавлены');
}
