import fs from 'node:fs';

/* 1. Карта */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const oldCard = "{ id: 'fazovyi', name: 'Фазовый сдвиг', cost: 2, reaction: true, freeAction: true, desc: 'не расходует действие; реакция: отменяет полученный урон', ops: [{ t: 'negate' }] },";
const newCard = "{ id: 'fazovyi', name: 'Фазовый сдвиг', cost: 2, reaction: true, manual: true, target: true, cancelLast: true, freeAction: true, desc: 'не расходует действие; при получении урона срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, и отменяет его последний урон, восстанавливая столько же здоровья', ops: [{ t: 'cancelLast' }] },";
if (!c.includes(oldCard)) throw new Error('не найден фазовый сдвиг');
c = c.replace(oldCard, newCard);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: фазовый сдвиг');

/* 2. Движок */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function erep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok движок: ' + label);
}

/* операция отмены последнего урона выбранного автора */
erep(`      case 'mutate': {`,
  `      case 'cancelLast': {
        var cancelSrc = ctx && ctx.target !== undefined && ctx.target !== null ? ctx.target : null;
        var cancelAmt = actor.lastHitBy && cancelSrc !== null ? (actor.lastHitBy[cancelSrc] || 0) : 0;
        if (cancelAmt <= 0 || cancelSrc === null) {
          events.push(actor.name + ' нечего отменять.');
          break;
        }
        delete actor.lastHitBy[cancelSrc];
        if (actor.lastAttacker === cancelSrc) { actor.lastDamage = 0; actor.lastAttacker = null; }
        var cancelBefore = actor.hp;
        actor.hp = Math.min(actor.maxHp, actor.hp + cancelAmt);
        events.push(actor.name + ' возвращает ' + (actor.hp - cancelBefore) + ' здоровья за последний урон.');
        break;
      }

      case 'mutate': {`,
  'операция cancelLast');

/* проверка выбранного автора */
erep(`    if (ab.undoLastReturn || ab.reflectLast) {`,
  `    if (ab.undoLastReturn || ab.reflectLast || ab.cancelLast) {`,
  'проверка автора для фазового сдвига');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);

/* 3. Интерфейс: в меню целей — только те, кто наносил урон */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
const oldTarget = `      var hitsMode = !!(ab.undoLastReturn || ab.reflectLast);`;
const newTarget = `      var hitsMode = !!(ab.undoLastReturn || ab.reflectLast || ab.cancelLast);`;
if (!a.includes(oldTarget)) throw new Error('не найден фильтр целей reactive');
a = a.replace(oldTarget, newTarget);
fs.writeFileSync(ap, a, 'utf8');
console.log('интерфейс: фазовый сдвиг в режиме выбора автора');

/* 4. Английское описание реакции */
const ep2 = 'game-lab/i18n/en-cards.js';
let en = fs.readFileSync(ep2, 'utf8').replace(/\r\n/g, '\n');
const oldEn = "    fazovyi: 'completely ignores incoming damage without spending mental.',";
const newEn = "    fazovyi: 'when taking damage, cancels it; on your turn you can use it manually: choose a player who damaged you and cancel their last damage, restoring the same amount of health.',";
if (!en.includes(oldEn)) throw new Error('не найдено английское описание фазового сдвига');
en = en.replace(oldEn, newEn);
fs.writeFileSync(ep2, en, 'utf8');
console.log('английское описание фазового сдвига');
