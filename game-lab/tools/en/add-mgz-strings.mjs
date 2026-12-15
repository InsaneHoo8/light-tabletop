import fs from 'node:fs';

/* 1. Строка вопроса без «?» */
let a = fs.readFileSync('game-lab/web/app.js', 'utf8').replace(/\r\n/g, '\n');
const oldQ = "'Как атаковать ' + targetP.acc + '?'";
const newQ = "'Как атаковать: ' + targetP.acc";
if (a.includes(oldQ)) {
  a = a.replace(oldQ, newQ);
  fs.writeFileSync('game-lab/web/app.js', a, 'utf8');
  console.log('ok: подпись выбора атаки');
}

/* 2. Английские строки */
const p = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const additions = {
  'Как атаковать: ': 'How to attack: ',
  'Ударить — обычный урон': 'Strike — normal damage',
  '1 урон и украсть артефакт': '1 damage and steal an artifact',
  'мутация: наносит и получает на 2 меньше': 'mutation: deals and takes 2 less',
  'дымовая шашка: не достать обычной атакой и способностями': 'smoke bomb: cannot be hit by basic attacks or abilities'
};

const lastBrace = u.lastIndexOf('};');
let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (u.includes("'" + ru + "'")) { console.log('уже есть: ' + ru); continue; }
  extra += "  '" + ru + "': '" + en + "',\n";
}
if (extra) {
  let head = u.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lastBrace);
  fs.writeFileSync(p, u, 'utf8');
  console.log('переводы добавлены');
}

/* 3. Подписи режимов в build-en */
const bp = 'game-lab/tools/build-en.mjs';
let b = fs.readFileSync(bp, 'utf8').replace(/\r\n/g, '\n');
if (!b.includes("'на себя':")) {
  const anchor = `const MODE_LABELS = {`;
  if (!b.includes(anchor)) throw new Error('не найден словарь режимов');
  b = b.replace(anchor, anchor + `
  'на себя': 'on yourself',
  'на цель': 'on a target',`);
  fs.writeFileSync(bp, b, 'utf8');
  console.log('подписи режимов добавлены');
}
