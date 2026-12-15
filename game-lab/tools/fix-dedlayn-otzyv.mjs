import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let c = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!c.includes(old)) { console.log('пропуск: ' + label); return; }
  c = c.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep("art('dedlayn', 'Горящий дедлайн', 'earth404', 2, 'три урона, а если у цели два артефакта и больше — пять', [{ t: 'dmgBonusArtifacts', who: 'target', base: 3, bonus: 2, need: 2 }], { target: true })",
  "art('dedlayn', 'Горящий дедлайн', 'earth404', 2, 'три урона, а если у цели четыре артефакта и больше — пять', [{ t: 'dmgBonusArtifacts', who: 'target', base: 3, bonus: 2, need: 4 }], { target: true })",
  'горящий дедлайн');

rep("art('otzyv', 'Токсичный отзыв', 'earth404', 1, 'минус две менталки и одна энергия у цели', [{ t: 'mental', who: 'target', n: -2 }, { t: 'energy', who: 'target', n: -1 }], { target: true })",
  "art('otzyv', 'Токсичный отзыв', 'earth404', 1, 'не тратит ход; минус 2 менталки и 2 энергии у цели, а если у неё нет ни того, ни другого — сбрасывает 2 случайных артефакта', [{ t: 'mental', who: 'target', n: -2 }, { t: 'energy', who: 'target', n: -2 }, { t: 'discardIfEmpty', who: 'target', n: 2 }], { target: true, freeAction: true })",
  'токсичный отзыв');

fs.writeFileSync(p, c, 'utf8');
console.log('правок: ' + n);
