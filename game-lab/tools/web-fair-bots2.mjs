import fs from 'node:fs';

/* 1. Мягкий выбор цели в движке */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(container, old, neu, label) {
  if (!container.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  return container.replace(old, neu);
}

const oldPick = `function pickWeakest(s, excludeIdx, excludeIdx2) {
  var best = null;
  var bestHp = Infinity;
  for (var i = 0; i < s.players.length; i++) {
    if (i === excludeIdx || i === excludeIdx2 || !s.players[i].alive) continue;
    if (s.players[i].hp < bestHp) { bestHp = s.players[i].hp; best = i; }
  }
  return best;
}`;

const newPick = `function pickWeakest(s, excludeIdx, excludeIdx2) {
  var alive = [];
  for (var i = 0; i < s.players.length; i++) {
    if (i === excludeIdx || i === excludeIdx2 || !s.players[i].alive) continue;
    alive.push(i);
  }
  if (!alive.length) return null;

  /* мягкий режим для игры против живого человека: иногда бот бьёт случайного,
     иначе трое сваливаются на одного и человек не успевает ходить */
  if (s.fairBots && alive.length > 1 && rand(s) < 0.5) {
    return alive[Math.floor(rand(s) * alive.length)];
  }

  var best = alive[0];
  for (var j = 1; j < alive.length; j++) {
    if (s.players[alive[j]].hp < s.players[best].hp) best = alive[j];
  }
  return best;
}`;

e = rep(e, oldPick, newPick, 'выбор цели');
n++;

e = rep(e, `    aggression: opts.aggression || 0,`, `    fairBots: !!opts.fairBots,
    aggression: opts.aggression || 0,`, 'поле режима');
n++;

fs.writeFileSync(ep, e, 'utf8');
console.log('движок: мягкий режим, правок ' + n);

/* 2. Браузерная игра включает режим */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

const oldNew = `state = E.newGame({ count: 4, seed: seed, chars: lineup });`;
const newNew = `state = E.newGame({ count: 4, seed: seed, chars: lineup, fairBots: true });`;
if (!a.includes(oldNew)) throw new Error('не найден старт партии');
a = a.replace(oldNew, newNew);

const oldResume = `state = E.newGame({ count: 4, seed: data.seed, chars: data.chars });`;
if (a.includes(oldResume)) a = a.replace(oldResume, `state = E.newGame({ count: 4, seed: data.seed, chars: data.chars, fairBots: true });`);

fs.writeFileSync(ap, a, 'utf8');
console.log('браузерная игра включает мягких ботов');
