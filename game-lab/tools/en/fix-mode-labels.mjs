import fs from 'node:fs';

const p = 'game-lab/tools/build-en.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const pairs = [
  ['наносит 6 урона', 'deals 6 damage'],
  ['наносит 3 урона всем противникам', 'deals 3 damage to all opponents'],
  ['наносит 3 урона и крадёт способность с артефактом', 'deals 3 damage and steals an ability with an artifact']
];
let add = '';
for (const [ru, en] of pairs) {
  if (s.includes("'" + ru + "':")) continue;
  add += "  '" + ru + "': '" + en + "',\n";
}
if (add) {
  const anchor = "const MODE_LABELS = {\n";
  if (!s.includes(anchor)) throw new Error('не найден MODE_LABELS');
  s = s.replace(anchor, anchor + add);
  fs.writeFileSync(p, s, 'utf8');
  console.log('EN mode labels добавлены');
} else {
  console.log('уже есть');
}
