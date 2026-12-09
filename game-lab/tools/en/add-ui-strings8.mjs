import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const additions = {
  'Сбросить: ': 'Discard: ',
  'Какой артефакт сбросить?': 'Which artifact to discard?',
  'Способности в руке': 'Abilities in hand',
  'Урон обычной атаки, здоровье, щит, менталка, энергия и способности в руке всех участников':
    'Normal attack damage, health, shield, mental, energy and abilities in hand for all participants'
};

const lastBrace = s.lastIndexOf('};');
if (lastBrace < 0) throw new Error('не найден конец словаря');

let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (s.includes("'" + ru + "'")) { console.log('уже есть: ' + ru); continue; }
  extra += "  '" + ru.replace(/'/g, "\\'") + "': '" + en.replace(/'/g, "\\'") + "',\n";
}

if (extra) {
  let head = s.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  s = head + extra + s.slice(lastBrace);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлено переводов: ' + (extra.match(/\n/g) || []).length);
}
