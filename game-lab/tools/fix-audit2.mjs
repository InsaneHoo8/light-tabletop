import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (s.includes('Аудит: урон по')) {
  console.log('уже есть');
} else {
  const old = `  /* Маг: усиление всех своих эффектов на два хода */
  if (opts && opts.attacker !== undefined && opts.attacker !== null) {
    var atkP = s.players[opts.attacker];
    if (atkP && atkP.buffAll) dmg = dmg + atkP.buffAll;
  }`;
  const neu = old + `

  /* Системный аудит: помеченная цель получает от Мирай на 2 больше */
  if (opts && opts.attacker !== undefined && opts.attacker !== null &&
      t.auditBonus > 0 && t.auditOwner === opts.attacker) {
    dmg = dmg + t.auditBonus;
    events.push('Аудит: урон по ' + t.dat + ' увеличен на ' + t.auditBonus + '.');
  }`;

  if (!s.includes(old)) throw new Error('не найден блок Мага');
  s = s.replace(old, neu);
  fs.writeFileSync(p, s, 'utf8');
  console.log('бонус аудита добавлен');
}
