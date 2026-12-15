import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const additions = {
  'Какой артефакт сбросить? Осталось выбрать: ': 'Which artifact to discard? Left to choose: ',
  'Какой артефакт сбросить у ': 'Which artifact to discard from ',
  '?': '?'
};

const lastBrace = s.lastIndexOf('};');
let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (s.includes("'" + ru + "'")) { console.log('уже есть: ' + ru); continue; }
  extra += "  '" + ru + "': '" + en + "',\n";
}

if (extra) {
  let head = s.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  s = head + extra + s.slice(lastBrace);
  fs.writeFileSync(p, s, 'utf8');
  console.log('переводы добавлены');
}
