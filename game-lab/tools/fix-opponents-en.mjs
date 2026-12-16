import fs from 'node:fs';

/* 1. Бот оценивает dmgNoEnergy как обычный урон */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
const oldScore = `  if (op.t === 'dmg') {
    if (who === 'self') val -= n * dmgMul * (1 - aggro * 0.7) * (1 + caution);
    else val += n * dmgMul * count;
  } else if`;
const newScore = `  if (op.t === 'dmg' || op.t === 'dmgNoEnergy') {
    if (who === 'self') val -= n * dmgMul * (1 - aggro * 0.7) * (1 + caution);
    else val += n * dmgMul * count;
  } else if`;
if (e.includes(oldScore)) {
  e = e.replace(oldScore, newScore);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('ok: оценка шокера у бота');
} else {
  console.log('ПРОПУСК: оценка шокера');
}

/* 2. Английские описания: all opponents и новый эффект */
const dp = 'game-lab/tools/en/desc-en.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function drep(old, neu, label) {
  if (!d.includes(old)) { console.log('ПРОПУСК desc-en: ' + label); return; }
  d = d.replace(old, neu);
  n++;
  console.log('ok desc-en: ' + label);
}

drep(`  if (who === 'others') return 'everyone else';
  if (who === 'othersNotTarget') return 'everyone else except the target';`,
  `  if (who === 'others') return 'all opponents';
  if (who === 'othersNotTarget') return 'all opponents except the target';`,
  'whoText');

drep(`    case 'dmg':
      if (w === 'others') return \`deals \${NUM(n)} damage to everyone else\`;
      if (w === 'othersNotTarget') return \`deals \${NUM(n)} damage to everyone else except the target\`;`,
  `    case 'dmgNoEnergy':
      if (w === 'target') return \`deals \${NUM(n)} damage to the target, or \${NUM(op.zeroN || n)} if it has no energy\`;
      return '';

    case 'dmg':
      if (w === 'others') return \`deals \${NUM(n)} damage to all opponents\`;
      if (w === 'othersNotTarget') return \`deals \${NUM(n)} damage to all opponents except the target\`;`,
  'dmg и dmgNoEnergy');

drep(`      if (w === 'others') return \`restores \${NUM(n)} health to everyone else\`;`,
  `      if (w === 'others') return \`restores \${NUM(n)} health to all opponents\`;`,
  'heal');

fs.writeFileSync(dp, d, 'utf8');
console.log('правок desc-en: ' + n);

/* 3. Подпись варианта Хаоса */
const bp = 'game-lab/tools/build-en.mjs';
let b = fs.readFileSync(bp, 'utf8').replace(/\r\n/g, '\n');
if (b.includes("'три урона всем остальным': 'three damage to everyone else'")) {
  b = b.replace("'три урона всем остальным': 'three damage to everyone else'",
    "'три урона всем противникам': 'three damage to all opponents'");
  fs.writeFileSync(bp, b, 'utf8');
  console.log('ok: подпись варианта Хаоса');
} else {
  console.log('ПРОПУСК: подпись варианта Хаоса');
}
