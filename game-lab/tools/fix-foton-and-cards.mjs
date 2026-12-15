import fs from 'node:fs';

/* ================= ДВИЖОК ================= */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) { console.log('пропуск: ' + label); return; }
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Фотонный барьер блокирует весь следующий получаемый урон */
rep(`  /* реакция защищающегося */
  dmg = tryReaction(s, targetIdx, dmg, events, opts);`,
  `  /* Фотонный барьер: весь следующий урон блокируется целиком */
  if (!opts.pierce && dmg > 0 && t.blockNext > 0) {
    events.push('Фотонный барьер поглотил весь удар: ' + dmg + '.');
    t.blockNext = 0;
    return 0;
  }

  /* реакция защищающегося */
  dmg = tryReaction(s, targetIdx, dmg, events, opts);`,
  'барьер: полный блок удара');

/* 2. Барьер живёт до следующего хода владельца */
rep(`  p.tookArtifact = false;
  p.skipGivenThisTurn = false;`,
  `  p.tookArtifact = false;
  p.skipGivenThisTurn = false;
  p.blockNext = 0;`,
  'барьер гаснет на своём следующем ходу');

/* 3. Пропуск: карты с уроном освобождены от правила «раз за ход» */
rep(`      case 'skip': {
        if (actor.skipGivenThisTurn) {
          events.push(actor.name + ' уже наложил пропуск хода в этом ходу.');
          break;
        }`,
  `      case 'skip': {
        var skipWithDamage = (op.forceByDamage === true);
        if (actor.skipGivenThisTurn && !skipWithDamage) {
          events.push(actor.name + ' уже наложил пропуск хода в этом ходу.');
          break;
        }`,
  'урочные карты с пропуском');

/* 4. Новая операция: сброс артефактов, если у цели нет ресурсов */
rep(`      case 'taxAll': {`,
  `      case 'discardIfEmpty': {
        for (var die = 0; die < targets.length; die++) {
          var dieT = s.players[targets[die]];
          if (dieT.mental > 0 || dieT.mana > 0) continue;
          var dieDropped = [];
          for (var dd = 0; dd < (op.n || 2); dd++) {
            if (!dieT.hand.length) break;
            var dIdx = Math.floor(rand(s) * dieT.hand.length);
            var dCard = dieT.hand.splice(dIdx, 1)[0];
            dieDropped.push(artifactById(dCard).name);
            pileArtifact(s, dCard);
          }
          if (dieDropped.length) {
            events.push(dieT.name + ' без менталки и энергии сбрасывает артефакты: ' + dieDropped.join(', ') + '.');
          }
        }
        break;
      }

      case 'taxAll': {`,
  'операция сброса при пустых ресурсах');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок в движке: ' + n);

/* ================= КАРТЫ ================= */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

let m = 0;
function crep(old, neu, label) {
  if (!c.includes(old)) { console.log('пропуск: ' + label); return; }
  c = c.replace(old, neu);
  m++;
  console.log('ok: ' + label);
}

/* Гравитационная ловушка: 3 менталки */
crep("art('gravitaciya', 'Гравитационная ловушка', 'space', 4,",
  "art('gravitaciya', 'Гравитационная ловушка', 'space', 3,",
  'ловушка 3 менталки');

/* Фотонный барьер: бесплатно и описание */
crep("art('foton', 'Фотонный барьер', 'space', 1, 'блокирует следующий удар целиком', [{ t: 'blockNext' }])",
  "art('foton', 'Фотонный барьер', 'space', 1, 'не тратит ход; блокирует весь следующий получаемый урон до вашего следующего хода', [{ t: 'blockNext' }], { freeAction: true })",
  'фотонный барьер');

/* Импульс ЭМИ без траты действия */
crep("art('emp', 'Импульс ЭМИ', 'space', 2, 'все теряют по две энергии', [{ t: 'energy', who: 'others', n: -2 }])",
  "art('emp', 'Импульс ЭМИ', 'space', 2, 'не тратит ход; все теряют по две энергии', [{ t: 'energy', who: 'others', n: -2 }], { freeAction: true })",
  'импульс ЭМИ');

/* Орбитальный сканер без траты действия */
crep("art('skaner', 'Орбитальный сканер', 'space', 1, 'смотрит три верхние карты колоды артефактов и берёт одну, остальные остаются в колоде', [{ t: 'chooseFromDeck', n: 3, take: 1 }])",
  "art('skaner', 'Орбитальный сканер', 'space', 1, 'не тратит ход; смотрит три верхние карты колоды артефактов и берёт одну, остальные остаются в колоде', [{ t: 'chooseFromDeck', n: 3, take: 1 }], { freeAction: true })",
  'орбитальный сканер');

/* Горящий дедлайн: 5 урона при четырёх артефактах */
crep("art('dedlayn', 'Горящий дедлайн', 'earth404', 2, 'три урона, а если у цели два артефакта и больше — пять', [{ t: 'dmgBonusArtifacts', who: 'target', base: 3, bonus: 2, need: 2 }])",
  "art('dedlayn', 'Горящий дедлайн', 'earth404', 2, 'три урона, а если у цели четыре артефакта и больше — пять', [{ t: 'dmgBonusArtifacts', who: 'target', base: 3, bonus: 2, need: 4 }])",
  'горящий дедлайн');

/* Токсичный отзыв: без траты действия, 2 менталки и 2 энергии, сброс артефактов */
crep("art('otzyv', 'Токсичный отзыв', 'earth404', 1, 'минус две менталки и одна энергия у цели', [{ t: 'mental', who: 'target', n: -2 }, { t: 'energy', who: 'target', n: -1 }])",
  "art('otzyv', 'Токсичный отзыв', 'earth404', 1, 'не тратит ход; минус 2 менталки и 2 энергии у цели, а если у неё нет ни того, ни другого — сбрасывает 2 случайных артефакта', [{ t: 'mental', who: 'target', n: -2 }, { t: 'energy', who: 'target', n: -2 }, { t: 'discardIfEmpty', who: 'target', n: 2 }], { freeAction: true })",
  'токсичный отзыв');

/* Способности с уроном и пропуском снова тратят действие; пропуск помечаем forceByDamage */
crep("{ id: 'prinuzhdenie', name: 'Принуждение к миру', cost: 4, target: true, freeAction: true, desc: 'не расходует действие; пропуск хода; если у цели больше здоровья, она получает разницу до восьми', ops: [{ t: 'skip', who: 'target' }, { t: 'dmgDiff', who: 'target', max: 8 }] }",
  "{ id: 'prinuzhdenie', name: 'Принуждение к миру', cost: 4, target: true, desc: 'пропуск хода; если у цели больше здоровья, она получает разницу до восьми', ops: [{ t: 'skip', who: 'target', forceByDamage: true }, { t: 'dmgDiff', who: 'target', max: 8 }] }",
  'принуждение к миру');

crep("{ id: 'boli', name: 'Иллюзия боли', cost: 3, target: true, freeAction: true, desc: 'не расходует действие; пропуск хода и три урона', ops: [{ t: 'skip', who: 'target' }, { t: 'dmg', who: 'target', n: 3 }] }",
  "{ id: 'boli', name: 'Иллюзия боли', cost: 3, target: true, desc: 'пропуск хода и три урона', ops: [{ t: 'skip', who: 'target', forceByDamage: true }, { t: 'dmg', who: 'target', n: 3 }] }",
  'иллюзия боли');

fs.writeFileSync(cp, c, 'utf8');
console.log('правок в картах: ' + m);
