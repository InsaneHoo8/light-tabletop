import fs from 'node:fs';

/* 1. Движок: источник запрета брать артефакты */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
const oldOp = `      case 'noTakeArtifacts':
        for (var nta = 0; nta < targets.length; nta++) s.players[targets[nta]].noTakeArtifacts = 1;
        events.push('Запрет брать артефакты из колоды.');
        break;`;
const newOp = `      case 'noTakeArtifacts':
        for (var nta = 0; nta < targets.length; nta++) {
          s.players[targets[nta]].noTakeArtifacts = 1;
          s.players[targets[nta]].noTakeArtifactsBy = effectSource(ctx, actor);
        }
        events.push('Запрет брать артефакты из колоды.');
        break;`;
if (!e.includes(oldOp)) throw new Error('не найдена операция noTakeArtifacts');
e = e.replace(oldOp, newOp);
fs.writeFileSync(ep, e, 'utf8');
console.log('движок: источник запрета брать артефакты');

/* 2. Интерфейс: явная строка дебаффа и глобальный запрет */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function arep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО (интерфейс): ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok интерфейс: ' + label);
}

arep(`    if (q.noArtifacts > 0) list.push('запрет артефактов' + (q.noArtifactsBy ? ' — ' + q.noArtifactsBy : ''));
    if (q.noTakeArtifacts > 0) list.push('нельзя брать артефакты из колоды');`,
  `    if (q.noArtifacts > 0 || q.noTakeArtifacts > 0) {
      var naParts = [];
      if (q.noArtifacts > 0) naParts.push('нельзя применять артефакты');
      if (q.noTakeArtifacts > 0) naParts.push('нельзя брать артефакты из колоды');
      var naSrc = q.noArtifactsBy || q.noTakeArtifactsBy || '';
      list.push((naSrc || 'санкции') + ': ' + naParts.join(', '));
    }`,
  'объединённая строка санкций');

arep(`    if (q.tax > 0) list.push('карты дороже на ' + q.tax);`,
  `    if (q.tax > 0) list.push('карты дороже на ' + q.tax);
    if (state.forbidAbilityMin || state.forbidArtifactMin) list.push('запретительный указ: нельзя играть способности от ' + (state.forbidAbilityMin || 0) + ' и артефакты от ' + (state.forbidArtifactMin || 0) + ' стоимости');`,
  'строка запретительного указа всем');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок интерфейса: ' + n);

/* 3. RU описание операции для документации */
const dp = 'game-lab/tools/desc-from-ops.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');
if (!d.includes("case 'noTakeArtifacts'")) {
  d = d.replace(`    case 'noArtifacts':
      return 'цель не может применять артефакты';`,
    `    case 'noArtifacts':
      return 'цель не может применять артефакты';
    case 'noTakeArtifacts':
      return 'цель не может брать артефакты из колоды';`);
  fs.writeFileSync(dp, d, 'utf8');
  console.log('RU описание noTakeArtifacts добавлено');
}

/* 4. EN UI ключи */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const ui = {
  'нельзя применять артефакты': 'cannot use artifacts',
  'нельзя брать артефакты из колоды': 'cannot take artifacts from the deck',
  'санкции': 'sanctions',
  'запретительный указ: нельзя играть способности от ': 'restrictive decree: cannot play abilities costing ',
  ' и артефакты от ': ' or artifacts costing ',
  ' стоимости': ' or more'
};
let extra = '';
for (const [ru, val] of Object.entries(ui)) {
  if (u.includes("'" + ru + "'")) continue;
  extra += "  '" + ru + "': '" + val.replace(/'/g, "\\'") + "',\n";
}
if (extra) {
  const lb = u.lastIndexOf('};');
  let head = u.slice(0, lb);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lb);
  fs.writeFileSync(up, u, 'utf8');
  console.log('EN UI ключи добавлены');
}
