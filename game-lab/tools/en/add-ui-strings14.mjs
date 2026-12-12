import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const additions = {
  "(закончит ход)": '(ends the turn)',
  '. Цифра выбирает действие, стрелки листают, Enter подтверждает.': '. A number picks an action, arrows scroll, Enter confirms.'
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

/* в английской сборке русские слова-числительные не нужны */
const bp = 'game-lab/tools/build-en.mjs';
let b = fs.readFileSync(bp, 'utf8').replace(/\r\n/g, '\n');

if (!b.includes('energyWord заменены на простые')) {
  const anchor = 'appEn = appEn.replace(/\\/\\* DIGITS_START \\*\\/[\\s\\S]*?\\/\\* DIGITS_END \\*\\//,';
  if (b.includes(anchor)) {
    b = b.replace(anchor, `/* energyWord заменены на простые: в английском нет склонений */
appEn = appEn.replace(/function plural\\([\\s\\S]*?function digits\\(text\\) \\{/,
  'function energyWord(text) { return text; }\\n  function damageWord(text) { return text; }\\n  function healthWord(text) { return text; }\\n  function mentalWord(text) { return text; }\\n  function digits(text) {');

` + anchor);
    fs.writeFileSync(bp, b, 'utf8');
    console.log('сборка: склонения убраны в английской версии');
  } else {
    console.log('не найдена точка замены в сборке');
  }
}
