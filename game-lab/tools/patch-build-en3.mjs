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

/* 1. после перевода подсказка «вариант» получает лишнюю ёлочку */
rep(`const appEn = translateSource(appSource, enUi, true);`,
  `let appEn = translateSource(appSource, enUi, true);

/* после подстановки остаётся хвост от русских кавычек: «...»? */
appEn = appEn.split("'\u00bb?'").join("'?'");
appEn = appEn.split('\u00bb?').join('?');

/* 2. звуковые подсказки ищут русские слова в тексте: для английского нужны свои шаблоны */
appEn = appEn.replace(/\\/получает \\\\d/g, '/takes \\\\d');
appEn = appEn.replace(/\\/щит\\/i/g, '/shield/i');
appEn = appEn.replace(/\\/восстанавливает\\|лечит\\/i/g, '/restores|heals/i');
appEn = appEn.replace(/\\/выбыл\\|погиб\\|окончена\\/i/g, '/eliminated|defeated|over/i');
appEn = appEn.replace(/\\/берёт\\|применяет\\/i/g, '/draws|uses/i');`,
  'подстановка интерфейса и звуковые шаблоны');

/* 3. проверка кириллицы не должна ругаться на русские комментарии */
rep(`    if (line.indexOf('lang="ru"') >= 0) return;`,
  `    if (line.indexOf('lang="ru"') >= 0) return;

    var trimmed = line.trim();
    if (trimmed.indexOf('//') === 0 || trimmed.indexOf('*') === 0 || trimmed.indexOf('/*') === 0) return;`,
  'проверка: пропускать комментарии');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
