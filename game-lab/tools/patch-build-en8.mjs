import fs from 'node:fs';

const p = 'game-lab/tools/build-en.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/* в английской сборке русская таблица числительных не нужна: описания уже с цифрами */
if (!s.includes('DIGITS_START')) {
  const anchor = `let appEn = translateSource(appSource, enUi, true);`;

  const neu = `let appEn = translateSource(appSource, enUi, true);

/* таблица русских числительных в английской версии не нужна */
appEn = appEn.replace(/\\/\\* DIGITS_START \\*\\/[\\s\\S]*?\\/\\* DIGITS_END \\*\\//,
  'function digits(text) { return text; }');`;

  if (!s.includes(anchor)) throw new Error('не найдена точка сборки интерфейса');
  s = s.replace(anchor, neu);
  fs.writeFileSync(p, s, 'utf8');
  console.log('сборка: таблица числительных удаляется в английской версии');
} else {
  console.log('уже есть');
}
