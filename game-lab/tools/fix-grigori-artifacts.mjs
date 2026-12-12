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

/* 1. Григорий: урон с трёх артефактов, лечение с четырёх, защиты нет */
rep(`  if (t.charId === 'grigori' && t.hand.length >= 3) {
    dmg = Math.max(1, dmg - 1);
  }`, ``, 'убрана защита Григория');

rep(`    if (th.charId === 'grigori' && th.hand.length >= 2) healAmount += 1;`,
  `    if (th.charId === 'grigori' && th.hand.length >= 4) healAmount += 1;`,
  'лечение Григория с четырёх');

rep(`    if (actor.charId === 'grigori' && actor.hand.length >= 2) shieldVal += 1;`,
  ``, 'убрана прибавка к щиту Григория');

rep(`    if (p.charId === 'grigori' && p.hand.length >= 1) dmgVal += 1;`,
  `    if (p.charId === 'grigori' && p.hand.length >= 3) dmgVal += 1;`,
  'урон Григория с трёх');

/* 2. никто не начинает с артефактом */
rep(`function dealStartArtifacts(s) {
  for (var i = 0; i < s.players.length; i++) {
    if (s.deck.length) s.players[i].hand.push(s.deck.shift());
  }
}`,
  `function dealStartArtifacts(s) {
  /* все начинают без артефактов: первый берётся уже в игре */
  return;
}`,
  'стартовых артефактов нет');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
