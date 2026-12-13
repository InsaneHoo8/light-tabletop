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

/* 1. Ловушка больше не запрещает атаковать других: только владельца */
rep(`          var trapped = s.players[nb[nn]];
          trapped.noTargetIdx = actor.idx;
          trapped.noAttack = 1;
          events.push(trapped.name + ' не может наносить урон ' + actor.gen + '.');`,
  `          var trapped = s.players[nb[nn]];
          trapped.noTargetIdx = actor.idx;
          events.push(trapped.name + ' не может наносить урон ' + actor.dat + '.');`,
  'ловушка: только владелец');

/* 2. Падежи в сообщениях ловушки */
rep("      return { ok: false, text: 'Гравитационная ловушка: наносить урон ' + s.players[p.noTargetIdx].gen + ' нельзя.' };",
  "      return { ok: false, text: 'Гравитационная ловушка: наносить урон ' + s.players[p.noTargetIdx].dat + ' нельзя.' };",
  'падеж в запрете');

rep("    return { ok: false, text: 'Гравитационная ловушка: наносить урон ' + s.players[forbidden].gen + ' нельзя.' };",
  "    return { ok: false, text: 'Гравитационная ловушка: наносить урон ' + s.players[forbidden].dat + ' нельзя.' };",
  'падеж в помощнике');

rep("    return { ok: false, text: 'Гравитационная ловушка: это заденет ' + s.players[forbidden].gen + ', а наносить ему урон нельзя.' };",
  "    return { ok: false, text: 'Гравитационная ловушка: это заденет ' + s.players[forbidden].acc + ', а наносить ему урон нельзя.' };",
  'падеж в массовой карте');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
