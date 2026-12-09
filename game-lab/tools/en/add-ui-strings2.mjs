import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const additions = {
  'Рука собрана. Бой начинается. Первым ходит ': 'Hands are built. The fight begins. First to act: ',
  '0. Назад к действиям': '0. Back to actions',
  'Главное меню. Выбор персонажа.': 'Main menu. Character selection.',
  'В главное меню': 'Back to main menu'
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
  /* перед закрывающей скобкой предыдущий элемент должен заканчиваться запятой */
  let head = s.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  s = head + extra + s.slice(lastBrace);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлено переводов: ' + (extra.match(/\n/g) || []).length);
}
