/* Собирает английскую версию браузерной игры из тех же исходников.

   Что делает:
   - game-lab/web/cards-en.js      — данные игры на английском
   - game-lab/web/bundle-en.js     — движок с английскими данными и переводом сообщений
   - game-lab/web/app-en.js        — интерфейс на английском
   - game-lab/web/index-en.html    — страница на английском

   Запуск: node game-lab/tools/build-en.mjs
*/

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, describeArtifact } from './en/desc-en.mjs';

const require = createRequire(import.meta.url);
const ru = require('../arena/cards.js');
const enCards = (await import('../i18n/en-cards.js')).default;
const enUi = (await import('../i18n/en-ui.js')).default;
const enEngine = (await import('../i18n/en-engine.js')).default;

const WEB = 'game-lab/web';

/* ---------- 1. данные на английском ---------- */

/* описание начинается с заглавной буквы */
function capitalize(text) {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function translateAbilities(list) {
  return list.map(function (ab) {
    const copy = JSON.parse(JSON.stringify(ab));
    const name = enCards.abilities[ab.id];
    copy.name = name || ab.name;

    copy.desc = capitalize(describe(ab, enCards));
    delete copy.detail;

    if (copy.modes) {
      copy.modes.forEach(function (m, i) {
        var ruLabel = ab.modes[i] && ab.modes[i].label;
        if (ruLabel && MODE_LABELS[ruLabel]) m.label = MODE_LABELS[ruLabel];
        else if (ruLabel) m.label = ruLabel;
      });
    }

    return copy;
  });
}

const MODE_LABELS = {
  'наносит 6 урона': 'deals 6 damage',
  'наносит 3 урона всем противникам': 'deals 3 damage to all opponents',
  'наносит 3 урона и крадёт способность с артефактом': 'deals 3 damage and steals an ability with an artifact',
  'на себя': 'on yourself',
  'на цель': 'on a target',
  'цель отдаёт ресурсы': 'the target gives up resources',
  'цель получает шесть урона': 'the target takes six damage',
  'три урона всем противникам': 'three damage to all opponents',
  'пять здоровья себе': 'five health to yourself',
  'три энергии себе': 'three energy to yourself',
  'восстанавливает 5 здоровья себе': 'restores 5 health to yourself',
  'восстанавливает 3 энергии себе': 'restores 3 energy to yourself',
  'восстанавливает 3 энергии за 2 менталки': 'restores 3 energy for 2 mental',
  'восстанавливает 3 менталки за 2 энергии': 'restores 3 mental for 2 energy',
  'ослабить цель': 'weaken the target',
  'усилить себя': 'empower yourself',
  'менталка в энергию': 'mental into energy',
  'энергия в менталку': 'energy into mental',
  'цель бьёт любого': 'the target hits anyone',
  'урон и кража': 'damage and theft'
};

const SHORT = {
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

const characters = ru.CHARACTERS.map(function (c) {
  const copy = JSON.parse(JSON.stringify(c));
  const tr = enCards.characters[c.id] || {};
  copy.full = tr.full || c.full;
  var short = SHORT[c.id] || copy.full;
  copy.name = short;
  copy.gen = short;
  copy.acc = short;
  copy.dat = short;
  copy.passive = tr.passive || c.passive;
  copy.abilities = translateAbilities(c.abilities);
  if (copy.text) copy.text = tr.full || copy.text;
  return copy;
});

const artifacts = ru.ARTIFACTS.map(function (a) {
  const copy = JSON.parse(JSON.stringify(a));
  copy.name = enCards.artifacts[a.id] || a.name;
  copy.desc = capitalize(describeArtifact(a));
  delete copy.detail;
  return copy;
});

const worlds = Object.assign({}, ru.WORLDS, enCards.worlds || {});

const dataCode = `/* Собрано machine: node game-lab/tools/build-en.mjs. Не править руками. */

var WORLDS = ${JSON.stringify(worlds, null, 2)};

var CHARACTERS = ${JSON.stringify(characters, null, 2)};

var ARTIFACTS = ${JSON.stringify(artifacts, null, 2)};

module.exports = {
  WORLDS: WORLDS,
  CHARACTERS: CHARACTERS,
  ARTIFACTS: ARTIFACTS
};
`;

fs.writeFileSync(path.join(WEB, 'cards-en.js'), dataCode, 'utf8');
console.log('данные: cards-en.js — ' + Math.round(dataCode.length / 1024) + ' КБ');

/* ---------- 2. бандл ---------- */

const engineCode = fs.readFileSync('game-lab/arena/engine.js', 'utf8');
const gameDataCode = fs.readFileSync('game-lab/arena/game-data.js', 'utf8');

const rulesJson = JSON.stringify(
  (enEngine.rules || []).map(function (r) {
    var pattern = r[0] instanceof RegExp ? r[0].source : String(r[0]);
    return [pattern, r[1]];
  })
);
const phrasesJson = JSON.stringify(enEngine.phrases || {});

const parts = [];
parts.push('/* Собрано из game-lab/arena. Не править руками: node game-lab/tools/build-en.mjs */');
parts.push('(function () {');
parts.push('  var defined = {};');
parts.push('  var cache = {};');
parts.push('  function define(name, factory) { defined[name] = factory; }');
parts.push('  function require(name) {');
parts.push('    name = name.replace(/^\\.\\//, "");');
parts.push('    if (cache[name]) return cache[name].exports;');
parts.push('    if (!defined[name]) throw new Error("No module " + name);');
parts.push('    var module = { exports: {} };');
parts.push('    cache[name] = module;');
parts.push('    defined[name](module, module.exports);');
parts.push('    return module.exports;');
parts.push('  }');

parts.push('');
parts.push('  define("cards.js", function (module, exports) {');
parts.push(dataCode);
parts.push('  });');

parts.push('');
parts.push('  define("game-data.js", function (module, exports) {');
parts.push(gameDataCode);
parts.push('  });');

parts.push('');
parts.push('  define("engine.js", function (module, exports) {');
parts.push(engineCode);
parts.push('  });');

parts.push('');
parts.push('  window.GameData = require("game-data.js");');
parts.push('  window.Engine = require("engine.js");');

/* перевод сообщений движка */
parts.push('');
parts.push('  var EN_RULES = ' + rulesJson + ';');
parts.push('  var EN_PHRASES = ' + phrasesJson + ';');
parts.push('');
parts.push('  function translateSentence(sentence) {');
parts.push('    for (var i = 0; i < EN_RULES.length; i++) {');
parts.push('      var re = new RegExp(EN_RULES[i][0]);');
parts.push('      if (re.test(sentence)) return sentence.replace(re, EN_RULES[i][1]);');
parts.push('    }');
parts.push('    return sentence;');
parts.push('  }');
parts.push('');
parts.push('  function translateOne(text) {');
parts.push('    if (!text) return text;');
parts.push('    if (EN_PHRASES[text]) return EN_PHRASES[text];');
parts.push('    var parts = String(text).split(/(?<=\\.)\\s+/);');
parts.push('    for (var i = 0; i < parts.length; i++) parts[i] = translateSentence(parts[i]);');
parts.push('    return parts.join(" ");');
parts.push('  }');
parts.push('');
parts.push('  window.translateEn = translateOne;');
parts.push('');
parts.push('  function deep(value) {');
parts.push('    if (typeof value === "string") return translateOne(value);');
parts.push('    if (!value || typeof value !== "object") return value;');
parts.push('    if (Array.isArray(value)) { for (var i = 0; i < value.length; i++) value[i] = deep(value[i]); return value; }');
parts.push('    if (value.text) value.text = translateOne(value.text);');
parts.push('    if (value.question) value.question = translateOne(value.question);');
parts.push('    if (value.label) value.label = translateOne(value.label);');
parts.push('    if (value.options) value.options = deep(value.options);');
parts.push('    return value;');
parts.push('  }');
parts.push('');
parts.push('  ["apply", "pickAbility", "nextStep", "statusText", "playerTargets", "abilityOptions", "artifactOptions", "pickOptions"].forEach(function (name) {');
parts.push('    var original = window.Engine[name];');
parts.push('    if (typeof original !== "function") return;');
parts.push('    window.Engine[name] = function () {');
parts.push('      var result = original.apply(null, arguments);');
parts.push('      if (typeof result === "string") return translateOne(result);');
parts.push('      return deep(result);');
parts.push('    };');
parts.push('  });');
parts.push('})();');

const bundleCode = parts.join('\n');
fs.writeFileSync(path.join(WEB, 'bundle-en.js'), bundleCode, 'utf8');
console.log('бандл: bundle-en.js — ' + Math.round(bundleCode.length / 1024) + ' КБ');

/* ---------- 3. интерфейс ---------- */

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/* замена русских строк в исходнике на английские, от длинных к коротким */
function translateSource(source, dict, literalQuotes) {
  const keys = Object.keys(dict).sort(function (a, b) { return b.length - a.length; });
  let out = source;

  for (const key of keys) {
    const value = dict[key];
    if (!key.trim()) continue;

    if (literalQuotes) {
      const pattern = new RegExp("'" + escapeRegExp(key).replace(/'/g, "\\\\'") + "'", 'g');
      const replacement = "'" + value.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
      out = out.split(pattern).join(replacement);
    } else {
      out = out.split(key).join(value);
    }
  }

  return out;
}

const appSource = fs.readFileSync(path.join(WEB, 'app.js'), 'utf8');
let appEn = translateSource(appSource, enUi, true);

/* таблица русских числительных в английской версии не нужна */
/* energyWord заменены на простые: в английском нет склонений */
appEn = appEn.replace(/function plural\([\s\S]*?function digits\(text\) \{/,
  'function energyWord(text) { return text; }\n  function damageWord(text) { return text; }\n  function healthWord(text) { return text; }\n  function mentalWord(text) { return text; }\n  function digits(text) {');

appEn = appEn.replace(/\/\* DIGITS_START \*\/[\s\S]*?\/\* DIGITS_END \*\//,
  'function energyWord(text) { return text; }\n' +
  '  function damageWord(text) { return text; }\n' +
  '  function healthWord(text) { return text; }\n' +
  '  function mentalWord(text) { return text; }\n' +
  '  function energyAcc(text) { return text; }\n' +
  '  function mentalAcc(text) { return text; }\n' +
  '  function digits(text) { return text; }');

/* комментарии на русском в собранном файле не нужны */
appEn = appEn.replace(/\/\*[\s\S]*?\*\//g, '');
appEn = appEn.replace(/^\s*\/\/.*$/gm, '');

/* звуковые подсказки: те же правила, но по английским словам */
appEn = appEn.split('/получает \\d/').join('/takes \\d/');
appEn = appEn.split('/щит/i').join('/shield/i');
appEn = appEn.split('/восстанавливает|лечит/i').join('/restores|heals/i');
appEn = appEn.split('/выбыл|погиб|окончена/i').join('/eliminated|defeated|over/i');
appEn = appEn.split('/берёт|применяет|применяет/i').join('/draws|uses|plays/i');

/* после подстановки остаётся хвост от русских кавычек: «...»? */
appEn = appEn.split("'»?'").join("'?'");
appEn = appEn.split('»?').join('?');

/* 2. звуковые подсказки ищут русские слова в тексте: для английского нужны свои шаблоны */
appEn = appEn.replace(/\/получает \\d/g, '/takes \\d');
appEn = appEn.replace(/\/щит\/i/g, '/shield/i');
appEn = appEn.replace(/\/восстанавливает\|лечит\/i/g, '/restores|heals/i');
appEn = appEn.replace(/\/выбыл\|погиб\|окончена\/i/g, '/eliminated|defeated|over/i');
appEn = appEn.replace(/\/берёт\|применяет\/i/g, '/draws|uses/i');
fs.writeFileSync(path.join(WEB, 'app-en.js'), appEn, 'utf8');
console.log('интерфейс: app-en.js — ' + Math.round(appEn.length / 1024) + ' КБ');

const htmlSource = fs.readFileSync(path.join(WEB, 'index.html'), 'utf8');
let htmlEn = translateSource(htmlSource, enUi, false);

/* ссылки на справочники: в английской версии — на английские страницы */
htmlEn = htmlEn
  .replace(/href="characters\.html"/g, 'href="characters-en.html"')
  .replace(/href="artifacts\.html"/g, 'href="artifacts-en.html"')
  .replace(/href="rules\.html"/g, 'href="rules-en.html"')
  .replace(/href="lore\.html"/g, 'href="lore-en.html"');

/* атрибуты: aria-label, title, placeholder, alt */
const ATTRS = {
  'Язык интерфейса': 'Interface language',
  'Разделы игры': 'Game sections'
};

htmlEn = htmlEn.replace(/(aria-label|title|placeholder|alt)="([^"]*)"/g, function (match, attr, value) {
  if (ATTRS[value.trim()]) return attr + '="' + ATTRS[value.trim()] + '"';
  var translated = enUi[value.trim()];
  return translated ? attr + '="' + translated + '"' : match;
});

/* английская страница подключает свои файлы */
htmlEn = htmlEn.replace(/bundle\.js(\?v=[^"]*)?/g, 'bundle-en.js');
htmlEn = htmlEn.replace(/app\.js(\?v=[^"]*)?/g, 'app-en.js');
/* ссылки на английские разделы */
htmlEn = htmlEn.replace(/href="rules\.html"/g, 'href="rules-en.html"');
htmlEn = htmlEn.replace(/href="lore\.html"/g, 'href="lore-en.html"');
htmlEn = htmlEn.replace('<html lang="ru">', '<html lang="en">');
htmlEn = htmlEn.replace(/<title>([^<]*)<\/title>/, '<title>War for the Sausage</title>');
/* обратная ссылка на русскую версию */
htmlEn = htmlEn.replace(
  /<a href="index-en\.html" hreflang="en" lang="en">[^<]*<\/a>/,
  '<a href="index.html" hreflang="ru" lang="ru">Русская версия</a>'
);

/* cache-stamp-en: метка версии для английской страницы */
var stampEn = Date.now().toString(36);
htmlEn = htmlEn.replace(/<link rel="stylesheet" href="style[^"]*">/g,
  '<link rel="stylesheet" href="style.css?v=0">');
htmlEn = htmlEn.replace(/\?v=[^"]*/g, '?v=' + stampEn);

/* скрипт чтения с клавиатуры мог пострадать при переводе: возвращаем корректный адрес */
htmlEn = htmlEn.replace(/<script src="pages-nav[^"]*"><\/script>/g,
  '<script src="pages-nav.js?v=' + stampEn + '"></script>');

/* основные скрипты тоже могли пострадать от перевода знака вопроса */
htmlEn = htmlEn.replace(/<script src="bundle[^"]*"><\/script>/g,
  '<script src="bundle-en.js?v=' + stampEn + '"></script>');
htmlEn = htmlEn.replace(/<script src="app[^"]*"><\/script>/g,
  '<script src="app-en.js?v=' + stampEn + '"></script>');

fs.writeFileSync(path.join(WEB, 'index-en.html'), htmlEn, 'utf8');
console.log('страница: index-en.html — ' + Math.round(htmlEn.length / 1024) + ' КБ');

/* ---------- 4. проверка: кириллицы не осталось ---------- */
const cyrillic = /[А-Яа-яЁё]/;
const leftovers = [];

for (const file of ['app-en.js', 'index-en.html', 'cards-en.js']) {
  const text = fs.readFileSync(path.join(WEB, file), 'utf8');
  const lines = text.split('\n');
  lines.forEach(function (line, i) {
    if (line.indexOf('lang="ru"') >= 0) return;

    var trimmed = line.trim();
    if (trimmed.indexOf('//') === 0 || trimmed.indexOf('*') === 0 || trimmed.indexOf('/*') === 0) return;
    if (cyrillic.test(line)) leftovers.push(file + ':' + (i + 1) + ': ' + line.trim().slice(0, 90));
  });
}

if (leftovers.length) {
  console.log('ОСТАЛОСЬ КИРИЛЛИЦЫ: ' + leftovers.length);
  leftovers.slice(0, 20).forEach(function (l) { console.log('  ' + l); });
  process.exitCode = 1;
} else {
  console.log('проверка: кириллицы в английских файлах нет');
}
