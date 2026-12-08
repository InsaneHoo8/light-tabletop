import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const additions = {
  'Поменяться артефактом (пассивка, ход не тратит)': 'Trade an artifact (passive, does not end your turn)',
  'Вернуть две способности (пассивка, ход не тратит)': 'Return two abilities (passive, does not end your turn)',
  'С кем поменяться?': 'Trade with whom?',
  ', артефактов ': ', artifacts '
};

const lastBrace = s.lastIndexOf('};');
if (lastBrace < 0) throw new Error('не найден конец словаря');

let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (s.includes("'" + ru + "'")) {
    console.log('уже есть: ' + ru);
    continue;
  }
  extra += "  '" + ru.replace(/'/g, "\\'") + "': '" + en.replace(/'/g, "\\'") + "',\n";
}

if (extra) {
  s = s.slice(0, lastBrace) + extra + s.slice(lastBrace);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлено переводов: ' + extra.split('\n').length - 1);
}
