import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const additions = {
  'Сбор руки': 'Hand draft',
  'Соперники выбирают способности.': 'Opponents are choosing abilities.',
  'Осталось взять способностей: ': 'Abilities left to pick: '
};

const lastBrace = u.lastIndexOf('};');
let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (u.includes("'" + ru + "'")) { console.log('уже есть: ' + ru); continue; }
  extra += "  '" + ru + "': '" + en + "',\n";
}
if (extra) {
  let head = u.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lastBrace);
  fs.writeFileSync(p, u, 'utf8');
  console.log('переводы добавлены');
}
