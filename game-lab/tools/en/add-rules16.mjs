import fs from 'node:fs';

/* 1. Ключ словаря с ведущей точкой */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');

const key = '. Способностей в руке: ';
if (!u.includes("'" + key + "'")) {
  const lastBrace = u.lastIndexOf('};');
  let head = u.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + "  '" + key + "': '. Abilities in hand: ',\n" + u.slice(lastBrace);
  fs.writeFileSync(up, u, 'utf8');
  console.log('словарь: ключ с точкой добавлен');
} else {
  console.log('ключ уже есть');
}

/* 2. Правила перевода новых сообщений */
const ep = 'game-lab/i18n/en-engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const anchor = `  rules: [`;
if (!e.includes('nothing to discard')) {
  const extra =
    `  rules: [
    [/^(.+): сбрасывать нечего\\.$/, '$1: nothing to discard.'],
    [/^(.+) возвращает способность «(.+)» в руку\\.$/, '$1 returns the ability "$2" to hand.'],
`;
  e = e.replace(anchor, extra);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('правила добавлены');
} else {
  console.log('правила уже есть');
}
