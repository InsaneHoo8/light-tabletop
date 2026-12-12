import fs from 'node:fs';

/* 1. Интерфейс: состояние «запрет брать артефакты» и неактивная кнопка взятия */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`    if (q.noArtifacts > 0) list.push('запрет артефактов');`,
  `    if (q.noArtifacts > 0) list.push('запрет артефактов');
    if (q.noTakeArtifacts > 0) list.push('нельзя брать артефакты из колоды');`,
  'состояния: запрет брать');

rep(`    list.push({
      id: 'take',
      label: p.tookArtifact
        ? 'Артефакт уже взят в этом ходу (один за ход)'
        : 'Взять артефакт из колоды (ход не тратит, один за ход)',
      disabled: !!p.tookArtifact,
      kind: 'take'
    });`,
  `    list.push({
      id: 'take',
      label: p.noTakeArtifacts > 0
        ? 'Взять артефакт нельзя: санкции'
        : (p.tookArtifact
          ? 'Артефакт уже взят в этом ходу (один за ход)'
          : 'Взять артефакт из колоды (ход не тратит, один за ход)'),
      disabled: !!p.tookArtifact || p.noTakeArtifacts > 0,
      kind: 'take'
    });`,
  'кнопка взятия под санкциями');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок: ' + n);

/* 2. Генераторы описаний: новая операция */
let r = fs.readFileSync('game-lab/tools/desc-from-ops.mjs', 'utf8').replace(/\r\n/g, '\n');
if (!r.includes("noTakeArtifacts")) {
  const anchor = "      case 'noArtifacts':";
  r = r.replace(anchor, `      case 'noTakeArtifacts':\n        return 'цель не может брать артефакты из колоды';\n\n` + anchor);
  fs.writeFileSync('game-lab/tools/desc-from-ops.mjs', r, 'utf8');
  console.log('русские описания: запрет брать');
}

let en = fs.readFileSync('game-lab/tools/en/desc-en.mjs', 'utf8').replace(/\r\n/g, '\n');
if (!en.includes("noTakeArtifacts")) {
  const anchorEn = "    case 'noArtifacts':";
  en = en.replace(anchorEn, `    case 'noTakeArtifacts':\n      return 'the target cannot take artifacts from the deck';\n\n` + anchorEn);
  fs.writeFileSync('game-lab/tools/en/desc-en.mjs', en, 'utf8');
  console.log('английские описания: запрет брать');
}
