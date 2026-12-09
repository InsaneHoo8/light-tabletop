import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const additions = {
  'Артефакт уже взят в этом ходу (один за ход)': 'An artifact was already taken this turn (one per turn)',
  'Взять артефакт из колоды (ход не тратит, один за ход)': 'Take an artifact from the deck (free action, one per turn)'
};

const lastBrace = s.lastIndexOf('};');
if (lastBrace < 0) throw new Error('не найден конец словаря');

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
  console.log('добавлено переводов: ' + (extra.match(/\n/g) || []).length);
}
