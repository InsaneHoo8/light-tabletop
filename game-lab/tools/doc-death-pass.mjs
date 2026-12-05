import fs from 'node:fs';

/* Правила: пропуск хода и артефакты выбывшего */
const p = 'game-lab/tools/gen-core-docs.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(
  "hod.push('- **Пропустить ход** — игрок отказывается от действия.');",
  "hod.push('- **Пропустить ход** — игрок отказывается от действия и восстанавливает две единицы менталки, но не выше предела.');",
  'пропуск даёт менталку'
);

rep(
  "hod.push('Побеждает последний живой. Если все выбыли одновременно, партия считается ничьей.');",
  "hod.push('Когда персонаж выбывает, все его артефакты уходят в общий сброс, а щит исчезает. Их может взять кто угодно, когда колода дойдёт до сброса.');\nhod.push('');\nhod.push('Побеждает последний живой. Если все выбыли одновременно, партия считается ничьей.');",
  'артефакты выбывшего'
);

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);

/* Та же тема — в правилах для промтов */
const rp = 'game-lab/tools/gen-rules-doc.mjs';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');

const oldPass = "add('- **Пропустить ход** — игрок отказывается от действия.');";
if (r.includes(oldPass)) {
  r = r.replace(oldPass, "add('- **Пропустить ход** — игрок отказывается от действия и восстанавливает две единицы менталки, но не выше предела.');");
  console.log('ok: правила для промтов — пропуск');
}

fs.writeFileSync(rp, r, 'utf8');
