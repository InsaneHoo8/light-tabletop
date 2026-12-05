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

/* мягкие боты для браузерной игры: не все бьют одного и того же */
rep(`function pickWeakest(s, excludeIdx, excludeIdx2) {
  var best = null;
  var bestHp = Infinity;
  for (var i = 0; i < s.players.length; i++) {
    if (i === excludeIdx || i === excludeIdx2 || !s.players[i].alive) continue;
    if (s.players[i].hp < bestHp) { bestHp = s.players[i].hp; best = i; }
  }
  return best;
}`,
  `function pickWeakest(s, excludeIdx, excludeIdx2) {
  var alive = [];
  for (var i = 0; i < s.players.length; i++) {
    if (i === excludeIdx || i === excludeIdx2 || !s.players[i].alive) continue;
    alive.push(i);
  }
  if (!alive.length) return null;

  /* мягкий режим: иногда бот выбирает цель случайно, а не добивает слабейшего —
     иначе трое ботов сваливаются на одного и человек не успевает играть */
  if (s.fairBots && alive.length > 1 && rand(s) < 0.5) {
    return alive[Math.floor(rand(s) * alive.length)];
  }

  var best = alive[0];
  for (var j = 1; j < alive.length; j++) {
    if (s.players[alive[j]].hp < s.players[best].hp) best = alive[j];
  }
  return best;
}`,
  'мягкий выбор цели');

rep(`  var s = {
    preferExtra: !!opts.preferExtra,`,
  `  var s = {
    fairBots: !!opts.fairBots,
    preferExtra: !!opts.preferExtra,`,
  'поле мягкого режима');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
