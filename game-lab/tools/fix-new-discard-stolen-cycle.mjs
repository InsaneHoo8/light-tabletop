import fs from 'node:fs';

const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`/* когда в новом сбросе собраны все способности персонажа, они возвращаются в старый сброс */
function moveNewDiscardToOld(p, events) {
  var ch = charById(p.charId);
  var total = ch && ch.abilities ? ch.abilities.length : 8;
  if (p.newDiscard.length >= total && total > 0) {
    var moved = p.newDiscard.length;
    while (p.newDiscard.length) p.oldDiscard.push(p.newDiscard.shift());
    events.push(p.name + ': в новом сбросе собраны все ' + moved + ' способностей — они перешли в старый сброс.');
  }
}`,
  `/* когда в новом сбросе собраны все доступные способности персонажа, они возвращаются в старый сброс */
function moveNewDiscardToOld(p, events) {
  var ch = charById(p.charId);
  var total = ch && ch.abilities ? ch.abilities.length : 8;
  var allOtherZonesEmpty = nativeHandCount(p) === 0 && p.pool.length === 0 && p.oldDiscard.length === 0;
  if (total > 0 && (p.newDiscard.length >= total || (p.newDiscard.length > 0 && allOtherZonesEmpty))) {
    var moved = p.newDiscard.length;
    while (p.newDiscard.length) p.oldDiscard.push(p.newDiscard.shift());
    events.push(p.name + ': в новом сбросе собраны все ' + moved + ' способностей — они перешли в старый сброс.');
  }
}`,
  'переход нового сброса при украденных способностях');

rep(`  var events = [];
  var freeAction = false;

  if (s.phase === 'over') return { ok: false, text: 'Партия окончена.' };`,
  `  var events = [];
  var freeAction = false;
  moveNewDiscardToOld(p, events);

  if (s.phase === 'over') return { ok: false, text: 'Партия окончена.' };`,
  'нормализация нового сброса в начале действия');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);

/* правила */
const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');
const oldRu = "add('Когда в новом сбросе соберутся все 8 способностей персонажа, они автоматически переходят в старый сброс — после этого их снова можно вернуть обменом.');";
const newRu = "add('Когда в новом сбросе соберутся все доступные способности персонажа (все 8, а если часть украдена — оставшиеся), они автоматически переходят в старый сброс — после этого их снова можно вернуть обменом.');";
if (!g.includes(oldRu)) throw new Error('не найдено правило нового сброса RU');
g = g.replace(oldRu, newRu);
fs.writeFileSync(gp, g, 'utf8');
console.log('RU правило нового сброса обновлено');

const rp = 'game-lab/tools/en/rules-en.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');
const oldEn = 'When the new discard collects all 8 abilities of a character, they automatically move to the old discard, and can be returned by exchange again.';
const newEn = 'When the new discard collects all available abilities of a character (all 8, or the remaining ones if some are stolen), they automatically move to the old discard, and can be returned by exchange again.';
if (!r.includes(oldEn)) throw new Error('не найдено правило нового сброса EN');
r = r.replace(oldEn, newEn);
fs.writeFileSync(rp, r, 'utf8');
console.log('EN правило нового сброса обновлено');
