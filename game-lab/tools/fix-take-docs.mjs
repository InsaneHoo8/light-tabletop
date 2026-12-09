import fs from 'node:fs';

/* 1. кнопка взятия в интерфейсе: подпись и блокировка после первого взятия */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

const old = "    list.push({ id: 'take', label: 'Взять артефакт из колоды (закончит ход)', disabled: false, kind: 'take' });";
const neu = "    list.push({\n      id: 'take',\n      label: p.tookArtifact\n        ? 'Артефакт уже взят в этом ходу (один за ход)'\n        : 'Взять артефакт из колоды (ход не тратит, один за ход)',\n      disabled: !!p.tookArtifact,\n      kind: 'take'\n    });";

if (!a.includes(old)) throw new Error('не найдена кнопка взятия артефакта');
a = a.replace(old, neu);
fs.writeFileSync(ap, a, 'utf8');
console.log('интерфейс: взятие артефакта бесплатно и одно за ход');

/* 2. правила */
const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');

const oldRule = "add('- Взять артефакт из колоды.');";
const newRule = "add('- Взять артефакт из колоды — не тратит действие, но только один раз за ход.');";

if (g.includes(oldRule)) {
  g = g.replace(oldRule, newRule);
  fs.writeFileSync(gp, g, 'utf8');
  console.log('правила: взятие без траты действия');
} else {
  console.log('правила: строка не найдена');
}

/* 3. английские правила */
const ep = 'game-lab/tools/en/rules-en.md';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const oldEn = '- Take an artifact from the deck.';
const newEn = '- Take an artifact from the deck — it does not cost your action, but only once per turn.';

if (e.includes(oldEn)) {
  e = e.replace(oldEn, newEn);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('английские правила: взятие без траты действия');
} else {
  console.log('английские правила: строка не найдена');
}
