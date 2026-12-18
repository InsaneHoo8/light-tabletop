import fs from 'node:fs';

/* 1. Движок: новая операция кражи энергии */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function erep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok движок: ' + label);
}

erep(`      case 'stealMental': {`,
  `      case 'stealEnergy': {
        for (var se = 0; se < targets.length; se++) {
          var seTarget = s.players[targets[se]];
          var seAmount = Math.min(seTarget.mana, op.n || 1);
          if (seAmount <= 0) continue;
          seTarget.mana -= seAmount;
          actor.mana = Math.min(actor.maxMana, actor.mana + seAmount);
          events.push(actor.name + ' забирает ' + seAmount + ' энергии у ' + seTarget.gen + '.');
        }
        break;
      }

      case 'stealMental': {`,
  'кража энергии');

/* 2. Бот: оценивает кражу ресурсов */
erep(`    else if (op.t === 'energy' || op.t === 'mental') {
      val += who === 'self' ? n * 0.5 : -n * 0.6 * count;`,
  `    else if (op.t === 'stealEnergy' || op.t === 'stealMental') {
      val += (op.n || 0) * 0.8 * count;
    } else if (op.t === 'energy' || op.t === 'mental') {
      val += who === 'self' ? n * 0.5 : -n * 0.6 * count;`,
  'оценка кражи у бота');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);

/* 3. Карта Жюльена */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const oldCard = "{ id: 'grabezh', name: 'Благородный грабеж', cost: 3, target: true, desc: 'три урона и кража трёх здоровья, трёх менталки и трёх энергии', ops: [{ t: 'dmg', who: 'target', n: 3 }, { t: 'drainHp', who: 'target', n: 3 }, { t: 'mental', who: 'target', n: -3 }, { t: 'energy', who: 'target', n: -3 }, { t: 'mental', who: 'self', n: 3 }, { t: 'energy', who: 'self', n: 3 }] }";
const newCard = "{ id: 'grabezh', name: 'Благородный грабеж', cost: 3, target: true, desc: 'три урона и кража до 3 здоровья, до 3 менталки и до 3 энергии — столько, сколько есть у цели', ops: [{ t: 'dmg', who: 'target', n: 3 }, { t: 'drainHp', who: 'target', n: 3 }, { t: 'stealMental', who: 'target', n: 3 }, { t: 'stealEnergy', who: 'target', n: 3 }] }";
if (!c.includes(oldCard)) throw new Error('не найден благородный грабеж');
c = c.replace(oldCard, newCard);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: благородный грабеж');

/* 4. Русские описания из операций */
const dp = 'game-lab/tools/desc-from-ops.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');
const oldRu = `    case 'drainHp':
      return \`забирает \${ACC(n)} здоровья у цели и восстанавливает столько же себе\`;`;
const newRu = oldRu + `
    case 'stealEnergy':
      return \`крадёт у цели до \${ACC(n)} энергии\`;
    case 'stealMental':
      return \`крадёт у цели до \${ACC(n)} менталки\`;`;
if (!d.includes(oldRu)) throw new Error('не найдено русское описание drainHp');
if (!d.includes("case 'stealEnergy'")) d = d.replace(oldRu, newRu);
fs.writeFileSync(dp, d, 'utf8');
console.log('описания RU обновлены');

/* 5. Английские описания из операций */
const ep2 = 'game-lab/tools/en/desc-en.mjs';
let en = fs.readFileSync(ep2, 'utf8').replace(/\r\n/g, '\n');
const oldEn = `    case 'drainHp':
      return \`drains \${NUM(n)} health from the target and restores the same amount to itself\`;`;
const newEn = oldEn + `
    case 'stealEnergy':
      return \`steals up to \${NUM(n)} energy from the target\`;
    case 'stealMental':
      return \`steals up to \${NUM(n)} mental from the target\`;`;
if (!en.includes(oldEn)) throw new Error('не найдено английское описание drainHp');
if (!en.includes("case 'stealEnergy'")) en = en.replace(oldEn, newEn);
fs.writeFileSync(ep2, en, 'utf8');
console.log('описания EN обновлены');
