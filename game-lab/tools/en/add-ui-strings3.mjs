import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const additions = {
  'Отдать: ': 'Give away: ',
  'Взять: ': 'Take: ',
  'Какой артефакт отдать?': 'Which artifact to give away?',
  'Что взять у ': 'What to take from ',
  '?': '?'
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
  console.log('добавлено: ' + (extra.match(/\n/g) || []).length);
}
