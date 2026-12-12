import fs from 'node:fs';

/* 1. Движок: запрет брать артефакты */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`    noArtifacts: 0,`, `    noArtifacts: 0,
    noTakeArtifacts: 0,`, 'поле запрета брать артефакты');

rep(`      case 'noArtifacts':`,
  `      case 'noTakeArtifacts':
        for (var nta = 0; nta < targets.length; nta++) s.players[targets[nta]].noTakeArtifacts = 1;
        events.push('Запрет брать артефакты из колоды.');
        break;

      case 'noArtifacts':`,
  'операция запрета брать');

rep(`  } else if (actionId === 'take') {
    if (p.tookArtifact) return { ok: false, text: 'Артефакт уже взят в этом ходу: можно только один.' };`,
  `  } else if (actionId === 'take') {
    if (p.noTakeArtifacts > 0) return { ok: false, text: 'Санкции: брать артефакты из колоды нельзя до вашего следующего хода.' };
    if (p.tookArtifact) return { ok: false, text: 'Артефакт уже взят в этом ходу: можно только один.' };`,
  'запрет взятия в действии');

rep(`  p.noAttack = 0;
  p.noAbilities = 0;
  p.noArtifacts = 0;`,
  `  p.noAttack = 0;
  p.noAbilities = 0;
  p.noArtifacts = 0;
  p.noTakeArtifacts = 0;`,
  'сброс в конце хода');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок в движке: ' + n);

/* 2. Карты: пакет санкций и запретительный указ */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

let m = 0;
function crep(old, neu, label) {
  if (!c.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  c = c.replace(old, neu);
  m++;
  console.log('ok: ' + label);
}

crep(`desc: 'один урон, цель теряет две менталки, две энергии и не может применять артефакты', ops: [{ t: 'dmg', who: 'target', n: 1 }, { t: 'mental', who: 'target', n: -2 }, { t: 'energy', who: 'target', n: -2 }, { t: 'noArtifacts', who: 'target' }]`,
  `desc: 'один урон, цель теряет две менталки, две энергии, не может применять артефакты и брать их из колоды', ops: [{ t: 'dmg', who: 'target', n: 1 }, { t: 'mental', who: 'target', n: -2 }, { t: 'energy', who: 'target', n: -2 }, { t: 'noArtifacts', who: 'target' }, { t: 'noTakeArtifacts', who: 'target' }]`,
  'пакет санкций');

crep(`desc: 'до вашего следующего хода нельзя играть способности от двух энергии и артефакты от трёх менталки', ops: [{ t: 'forbidBig', abilityMin: 2, artifactMin: 3 }]`,
  `desc: 'до вашего следующего хода нельзя играть способности и артефакты стоимостью 2 и выше', ops: [{ t: 'forbidBig', abilityMin: 2, artifactMin: 2 }]`,
  'запретительный указ');

fs.writeFileSync(cp, c, 'utf8');
console.log('правок в картах: ' + m);
