import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. при выбывании артефакты уходят в сброс */
rep(`  if (t.hp <= 0) {
    t.hp = 0;
    t.alive = false;
    events.push(t.name + ' выбывает.');
  }`,
  `  if (t.hp <= 0) {
    t.hp = 0;
    t.alive = false;
    events.push(t.name + ' выбывает.');
    /* накопленные артефакты уходят в общий сброс, а не исчезают */
    if (t.hand.length) {
      var droppedCount = t.hand.length;
      while (t.hand.length) pileArtifact(s, t.hand.pop());
      events.push('Его артефакты уходят в сброс: ' + droppedCount + '.');
    }
    t.shield = 0;
    t.shieldCards = [];
  }`,
  'артефакты выбывшего в сброс');

/* 2. пропуск хода восстанавливает две менталки */
rep(`    } else if (actionId === 'pass') {
      events.push(p.name + ' пропускает ход.');`,
  `    } else if (actionId === 'pass') {
      var beforePass = p.mental;
      p.mental = Math.min(p.maxMental, p.mental + 2);
      events.push(p.name + ' пропускает ход и восстанавливает менталку: ' +
        beforePass + ' стало ' + p.mental + ' из ' + p.maxMental + '.');`,
  'пропуск даёт менталку');

/* 3. понятные причины отказа при возврате способности */
rep(`    if (wantAbility) {
      if (p.abilities.length >= p.handLimit) return { ok: false, text: 'Рука заполнена.' };`,
  `    if (wantAbility) {
      if (p.abilities.length >= p.handLimit) {
        return { ok: false, text: 'Рука заполнена: сначала сыграйте способность, потом возвращайте.' };
      }`,
  'понятный отказ: рука полна');

rep(`      if (!taken) return { ok: false, text: 'Брать нечего: пул и старый сброс пусты.' };`,
  `      if (!taken) return { ok: false, text: 'Возвращать нечего: свежий пул и старый сброс пусты. Берите карты из нового сброса нельзя, пока не закончится старый.' };`,
  'понятный отказ: нечего брать');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
