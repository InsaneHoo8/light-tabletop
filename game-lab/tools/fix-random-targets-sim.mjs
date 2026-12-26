import fs from 'node:fs';

/* 1. Движок: опция случайной цели для симуляций */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok движок: ' + label);
}
rep(`    fairBots: !!opts.fairBots,
    aggression:`,
  `    fairBots: !!opts.fairBots,
    randomTargets: !!opts.randomTargets,
    aggression:`,
  'опция randomTargets');
rep(`  if (!alive.length) return null;

  /* мягкий режим для игры против живого человека: иногда бот бьёт случайного,`,
  `  if (!alive.length) return null;

  if (s.randomTargets) return alive[Math.floor(rand(s) * alive.length)];

  /* мягкий режим для игры против живого человека: иногда бот бьёт случайного,`,
  'случайная цель pickWeakest');
rep(`      var t = s.players[nb[i]];
      var eff = Math.min(t.hp, p.dmg + p.buff);
      var forcedBonus = 0;`,
  `      var t = s.players[nb[i]];
      var eff = s.randomTargets ? (p.dmg + p.buff) : Math.min(t.hp, p.dmg + p.buff);
      var forcedBonus = 0;`,
  'урон при выборе цели без здоровья');
rep(`      out.push({ action: 'attack', picks: { target: nb[i] }, score: forcedBonus + 0.8 + eff * 1.3 + (t.hp <= 4 ? 2 : 0) + (s.round > 30 ? 3 : 0) });`,
  `      var attackScore = forcedBonus + 0.8 + eff * 1.3;
      if (s.randomTargets) attackScore += rand(s) * 0.01;
      else attackScore += (t.hp <= 4 ? 2 : 0) + (s.round > 30 ? 3 : 0);
      out.push({ action: 'attack', picks: { target: nb[i] }, score: attackScore });`,
  'случайный выбор цели обычной атаки');
fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);

/* 2. sim-report: env RANDOM_TARGETS */
const sp = 'game-lab/tools/sim-report.mjs';
let s = fs.readFileSync(sp, 'utf8').replace(/\r\n/g, '\n');
let sn = 0;
function srep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО (sim-report): ' + label);
  s = s.replace(old, neu);
  sn++;
  console.log('ok sim-report: ' + label);
}
srep(`const FAIR_BOTS = process.env.FAIR_BOTS === '1';`,
  `const FAIR_BOTS = process.env.FAIR_BOTS === '1';
const RANDOM_TARGETS = process.env.RANDOM_TARGETS === '1';`,
  'флаг randomTargets');
srep(`fairBots: FAIR_BOTS, aggression:`,
  `fairBots: FAIR_BOTS, randomTargets: RANDOM_TARGETS, aggression:`,
  'передача randomTargets');
fs.writeFileSync(sp, s, 'utf8');
console.log('правок sim-report: ' + sn);
