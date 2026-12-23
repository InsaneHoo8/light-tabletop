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

/* 1. Отдельное сообщение для кражи здоровья */
rep(`  t.hp -= dmg;
  events.push(t.name + ' получает ' + dmg + '. Осталось ' + Math.max(0, t.hp) + ' из ' + t.maxHp + '.');`,
  `  t.hp -= dmg;
  if (opts && opts.drain) {
    var drainName = s.players[opts.attacker] ? s.players[opts.attacker].name : '';
    events.push(drainName + ' забирает ' + dmg + ' здоровья у ' + t.gen + '. Осталось ' + Math.max(0, t.hp) + ' из ' + t.maxHp + '.');
  } else {
    events.push(t.name + ' получает ' + dmg + '. Осталось ' + Math.max(0, t.hp) + ' из ' + t.maxHp + '.');
  }`,
  'сообщение о краже здоровья');

/* 2. drainHp: помечаем удар как кражу и пишем лечение */
rep(`        for (var dh = 0; dh < targets.length; dh++) {
          var lost = Math.min(s.players[targets[dh]].hp, op.n);
          damage(s, targets[dh], lost, events, { attacker: actor.idx, pierce: true });
          actor.hp = Math.min(actor.maxHp, actor.hp + lost);
        }`,
  `        for (var dh = 0; dh < targets.length; dh++) {
          var lost = Math.min(s.players[targets[dh]].hp, op.n);
          var drainHealBefore = actor.hp;
          damage(s, targets[dh], lost, events, { attacker: actor.idx, pierce: true, drain: true });
          actor.hp = Math.min(actor.maxHp, actor.hp + lost);
          if (actor.hp > drainHealBefore) events.push(actor.name + ' восстанавливает ' + (actor.hp - drainHealBefore) + ' здоровья.');
        }`,
  'отдельное лечение при краже здоровья');

fs.writeFileSync(p, s, 'utf8');
console.log('правок движка: ' + n);

/* 3. EN правила */
const tp = 'game-lab/i18n/en-engine.js';
let t = fs.readFileSync(tp, 'utf8').replace(/\r\n/g, '\n');
const rules = [
  `    [/^(.+) забирает (\\d+) здоровья у (.+)\\. Осталось (\\d+) из (\\d+)\\.$/, '$1 drains $2 health from $3. $4 of $5 left.'],`,
  `    [/^(.+) восстанавливает (\\d+) здоровья\\.$/, '$1 restores $2 health.'],`
];
let add = '';
for (const line of rules) {
  const key = line.split('/^')[1].split('/,')[0];
  if (t.includes(key)) continue;
  add += line + '\n';
}
if (add) {
  const anchor = `  rules: [`;
  t = t.replace(anchor, anchor + '\n' + add);
  fs.writeFileSync(tp, t, 'utf8');
  console.log('EN правила добавлены');
}
