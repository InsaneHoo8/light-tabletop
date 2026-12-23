import fs from 'node:fs';

/* ================= 1. Движок ================= */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok движок: ' + label);
}

/* helper */
rep(`function abilityById(id) {`,
  `function nativeHandCount(p) {
  var count = 0;
  for (var nh = 0; nh < p.abilities.length; nh++) {
    if (!p.abilities[nh].stolen) count++;
  }
  return count;
}

function abilityById(id) {`,
  'подсчёт родных способностей');

/* draft */
rep(`  if (p.abilities.length >= p.handLimit) return { ok: false, text: 'Рука заполнена.' };`,
  `  if (nativeHandCount(p) >= p.handLimit) return { ok: false, text: 'Рука заполнена.' };`,
  'выбор в драфте');

/* returnAbility */
rep(`          if (actor.abilities.length >= actor.handLimit) {`,
  `          if (nativeHandCount(actor) >= actor.handLimit) {`,
  'возврат способностей из сброса');

/* chooseAbility */
rep(`        var freeSlots = actor.handLimit - actor.abilities.length;`,
  `        var freeSlots = actor.handLimit - nativeHandCount(actor);`,
  'свободные места для выбора способностей');

/* pending ability */
rep(`    if (pa.chosen >= pa.take || p.abilities.length >= p.handLimit || !abilityCandidates(p, pa.excludeId).length) {`,
  `    if (pa.chosen >= pa.take || nativeHandCount(p) >= p.handLimit || !abilityCandidates(p, pa.excludeId).length) {`,
  'завершение выбора способностей');

/* exchange UI hint */
rep(`    var canRestore = nextExchangeCard(p) !== null && p.abilities.length < p.handLimit;`,
  `    var canRestore = nextExchangeCard(p) !== null && nativeHandCount(p) < p.handLimit;`,
  'обмен на способность: доступность');

/* Glyuk restore action */
rep(`    if (p.abilities.length) return { ok: false, text: 'Рука не пуста.' };`,
  `    if (nativeHandCount(p) > 0) return { ok: false, text: 'Рука не пуста.' };`,
  'восстановление Глюка');

/* Mag exchange auto ability */
rep(`      if (p.abilities.length < p.handLimit) {
        if (p.pool.length > 0) {`,
  `      if (nativeHandCount(p) < p.handLimit) {
        if (p.pool.length > 0) {`,
  'обмен Мага на способность');

/* exchange mode 1 */
rep(`      if (p.abilities.length >= p.handLimit) {
        return { ok: false, text: 'Рука заполнена: сначала сыграйте способность, потом возвращайте.' };
      }`,
  `      if (nativeHandCount(p) >= p.handLimit) {
        return { ok: false, text: 'Рука заполнена: сначала сыграйте способность, потом возвращайте.' };
      }`,
  'обмен на возврат способности');

/* bot exchange */
rep(`    if (nextCard && p.abilities.length < p.handLimit) {`,
  `    if (nextCard && nativeHandCount(p) < p.handLimit) {`,
  'обмен бота');

/* bot Glyuk restore */
rep(`  if (p.charId === 'glyuk' && !p.abilities.length && !p.passiveUsed.restore && (p.pool.length || p.oldDiscard.length)) {`,
  `  if (p.charId === 'glyuk' && nativeHandCount(p) === 0 && !p.passiveUsed.restore && (p.pool.length || p.oldDiscard.length)) {`,
  'восстановление Глюка у бота');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);

/* ================= 2. Интерфейс ================= */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let an = 0;
function arep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО (интерфейс): ' + label);
  a = a.replace(old, neu);
  an++;
  console.log('ok интерфейс: ' + label);
}

arep(`    var handFull = p.abilities.length >= p.handLimit;`,
  `    var nativeHand = p.abilities.filter(function (ab) { return !ab.stolen; }).length;
    var handFull = nativeHand >= p.handLimit;`,
  'обмен: проверка лимита родных способностей');

arep(`    if (p.charId === 'glyuk' && !p.abilities.length && !p.passiveUsed.restore) {`,
  `    if (p.charId === 'glyuk' && !p.abilities.some(function (ab) { return !ab.stolen; }) && !p.passiveUsed.restore) {`,
  'кнопка восстановления Глюка');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок интерфейса: ' + an);
