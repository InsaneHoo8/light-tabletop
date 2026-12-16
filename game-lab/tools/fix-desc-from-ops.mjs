import fs from 'node:fs';

const p = 'game-lab/tools/desc-from-ops.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) { console.log('ПРОПУСК: ' + label); return; }
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. «всем противникам» */
rep(`  if (who === 'others') return 'всем остальным';
  if (who === 'othersNotTarget') return 'всем остальным, кроме цели';`,
  `  if (who === 'others') return 'всем противникам';
  if (who === 'othersNotTarget') return 'всем противникам, кроме цели';`,
  'whoText');

rep("      if (w === 'others') return `наносит по ${NUM(n)} урона всем остальным`;",
  "      if (w === 'others') return `наносит по ${NUM(n)} урона всем противникам`;",
  'dmg others');

rep("      if (w === 'othersNotTarget') return `наносит по ${NUM(n)} урона всем остальным, кроме цели`;",
  "      if (w === 'othersNotTarget') return `наносит по ${NUM(n)} урона всем противникам, кроме цели`;",
  'dmg othersNotTarget');

rep("      if (w === 'others') return `восстанавливает по ${NUM(n)} здоровья всем остальным`;",
  "      if (w === 'others') return `восстанавливает по ${NUM(n)} здоровья всем противникам`;",
  'heal others');

/* 2. Убираем «но не ниже одной единицы» */
rep("return `снижает получаемый урон на ${ACC(n)} на ${NUM(op.turns || 1)} хода, но не ниже одной единицы`;",
  "return `снижает получаемый урон на ${ACC(n)} на ${NUM(op.turns || 1)} хода`;",
  'dmgReduce без «не ниже»');

/* 3. Описания новых операций */
rep(`    case 'dmgReduce':`,
  `    case 'dmgNoEnergy':
      return \`наносит \${NUM(n)} урона выбранной цели, а если у цели 0 энергии — \${NUM(op.zeroN || n)} урона\`;
    case 'mutate':
      if (w === 'self') return 'накладывает мутацию на себя: наносит и получает на 2 меньше до конца круга';
      return 'накладывает мутацию: цель наносит и получает на 2 меньше до конца круга';
    case 'smoke':
      return 'до следующего хода его нельзя достать обычной атакой и способностями, артефакты по нему работают';
    case 'reflectLast':
      return 'возвращает здоровье на последний полученный урон и направляет его в выбранную цель, кроме автора урона';
    case 'undoLastReturn':
      return 'отменяет последний полученный урон и возвращает его автору';
    case 'dmgReduce':`,
  'новые операции');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
