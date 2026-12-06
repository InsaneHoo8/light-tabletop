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

/* названия вариантов способностей */
rep(`const SHORT = {`,
  `const MODE_LABELS = {
  'цель отдаёт ресурсы': 'the target gives up resources',
  'цель получает шесть урона': 'the target takes six damage',
  'три урона всем остальным': 'three damage to everyone else',
  'пять здоровья себе': 'five health to yourself',
  'три энергии себе': 'three energy to yourself',
  'ослабить цель': 'weaken the target',
  'усилить себя': 'empower yourself',
  'менталка в энергию': 'mental into energy',
  'энергия в менталку': 'energy into mental',
  'цель бьёт любого': 'the target hits anyone',
  'урон и кража': 'damage and theft'
};

const SHORT = {`,
  'названия вариантов');

/* подставляем названия вариантов при сборке данных */
rep(`    if (copy.modes) {
      copy.modes.forEach(function (m, i) {
        if (ab.modes[i] && ab.modes[i].label) m.label = m.label || ab.modes[i].label;
      });
    }`,
  `    if (copy.modes) {
      copy.modes.forEach(function (m, i) {
        var ruLabel = ab.modes[i] && ab.modes[i].label;
        if (ruLabel && MODE_LABELS[ruLabel]) m.label = MODE_LABELS[ruLabel];
        else if (ruLabel) m.label = ruLabel;
      });
    }`,
  'подстановка вариантов');

/* атрибуты, которых нет в словаре текстов */
rep(`htmlEn = htmlEn.replace(/(aria-label|title|placeholder|alt)="([^"]*)"/g, function (match, attr, value) {`,
  `const ATTRS = {
  'Язык интерфейса': 'Interface language',
  'Разделы игры': 'Game sections'
};

htmlEn = htmlEn.replace(/(aria-label|title|placeholder|alt)="([^"]*)"/g, function (match, attr, value) {
  if (ATTRS[value.trim()]) return attr + '="' + ATTRS[value.trim()] + '"';`,
  'перевод aria-label');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
