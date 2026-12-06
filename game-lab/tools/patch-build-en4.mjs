import fs from 'node:fs';

const p = 'game-lab/tools/build-en.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. короткие имена персонажей для сообщений движка */
rep(`const characters = ru.CHARACTERS.map(function (c) {`,
  `const SHORT = {
  mirai: 'Mirai',
  hrom: 'Chrom',
  glyuk: 'Glitch',
  borya: 'Borya',
  lyusya: 'Lyusya',
  grigori: 'Grigori',
  mag: 'Mad Mage',
  grog: 'Grog',
  zhulien: 'Julien',
  omnis: 'Omnis',
  heil: 'Heil',
  etkora: "Et'Kora"
};

const characters = ru.CHARACTERS.map(function (c) {`,
  'короткие имена');

rep(`  copy.full = tr.full || c.full;`,
  `  copy.full = tr.full || c.full;
  var short = SHORT[c.id] || copy.full;
  copy.name = short;
  copy.gen = short;
  copy.acc = short;
  copy.dat = short;`,
  'поля имени в данных');

/* 2. русские комментарии в английском интерфейсе убираем, шаблоны звуков переводим */
rep(`let appEn = translateSource(appSource, enUi, true);`,
  `let appEn = translateSource(appSource, enUi, true);

/* комментарии на русском в собранном файле не нужны */
appEn = appEn.replace(/\\/\\*[\\s\\S]*?\\*\\//g, '');
appEn = appEn.replace(/^\\s*\\/\\/.*$/gm, '');

/* звуковые подсказки: те же правила, но по английским словам */
appEn = appEn.split('/получает \\\\d/').join('/takes \\\\d/');
appEn = appEn.split('/щит/i').join('/shield/i');
appEn = appEn.split('/восстанавливает|лечит/i').join('/restores|heals/i');
appEn = appEn.split('/выбыл|погиб|окончена/i').join('/eliminated|defeated|over/i');
appEn = appEn.split('/берёт|применяет|применяет/i').join('/draws|uses|plays/i');`,
  'чистка комментариев и звуков');

/* 3. атрибуты страницы тоже переводятся */
rep(`let htmlEn = translateSource(htmlSource, enUi, false);`,
  `let htmlEn = translateSource(htmlSource, enUi, false);

/* атрибуты: aria-label, title, placeholder, alt */
htmlEn = htmlEn.replace(/(aria-label|title|placeholder|alt)="([^"]*)"/g, function (match, attr, value) {
  var translated = enUi[value.trim()];
  return translated ? attr + '="' + translated + '"' : match;
});`,
  'перевод атрибутов');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
