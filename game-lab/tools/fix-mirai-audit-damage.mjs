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

if (!s.includes('Аудит: урон по')) {
  rep(`  /* Маг: усиление всех своих эффектов на два хода */
  if (opts && opts.attacker !== undefined && opts.attacker !== null) {
    var atkP = s.players[opts.attacker];
    if (atkP && atkP.buffAll) dmg = dmg + atkP.buffAll;
  }`,
    `  /* Маг: усиление всех своих эффектов на два хода */
  if (opts && opts.attacker !== undefined && opts.attacker !== null) {
    var atkP = s.players[opts.attacker];
    if (atkP && atkP.buffAll) dmg = dmg + atkP.buffAll;
  }

  /* Системный аудит: помеченная цель получает от Мирай на 2 больше */
  if (opts && opts.attacker !== undefined && opts.attacker !== null &&
      t.auditBonus > 0 && t.auditOwner === opts.attacker) {
    dmg = dmg + t.auditBonus;
    events.push('Аудит: урон по ' + t.dat + ' увеличен на ' + t.auditBonus + '.');
  }`,
    'аудит: бонус к урону');
}

if (!s.includes('auditBonus: 0')) {
  rep(`    marked: 0,`, `    marked: 0,
    markOwner: null,
    markDelay: 0,
    auditBonus: 0,
    auditOwner: null,
    auditDelay: 0,`, 'поля меток');
}

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
