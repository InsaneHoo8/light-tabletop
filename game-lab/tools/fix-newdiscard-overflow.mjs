import fs from 'node:fs';

/* ================= 1. Движок ================= */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function erep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО (движок): ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok движок: ' + label);
}

erep(`function pileAfterUse(s, p, ab) {`,
  `/* когда в новом сбросе собраны все способности персонажа, они возвращаются в старый сброс */
function moveNewDiscardToOld(p, events) {
  var ch = charById(p.charId);
  var total = ch && ch.abilities ? ch.abilities.length : 8;
  if (p.newDiscard.length >= total && total > 0) {
    var moved = p.newDiscard.length;
    while (p.newDiscard.length) p.oldDiscard.push(p.newDiscard.shift());
    events.push(p.name + ': в новом сбросе собраны все ' + moved + ' способностей — они перешли в старый сброс.');
  }
}

function pileAfterUse(s, p, ab) {`,
  'функция переноса нового сброса');

erep(`        if (owner.pool.length > 0) owner.oldDiscard.push(clean);
        else owner.newDiscard.push(clean);
        return;`,
  `        if (owner.pool.length > 0) owner.oldDiscard.push(clean);
        else owner.newDiscard.push(clean);
        moveNewDiscardToOld(owner, events);
        return;`,
  'перенос у сворованной карты');

erep(`  if (p.pool.length > 0) p.oldDiscard.push(ab);
  else p.newDiscard.push(ab);
}`,
  `  if (p.pool.length > 0) p.oldDiscard.push(ab);
  else p.newDiscard.push(ab);
  moveNewDiscardToOld(p, events);
}`,
  'перенос после своей карты');

erep(`        if (tda.pool.length > 0) tda.oldDiscard.push(lost); else tda.newDiscard.push(lost);`,
  `        if (tda.pool.length > 0) tda.oldDiscard.push(lost); else tda.newDiscard.push(lost);
        moveNewDiscardToOld(tda, events);`,
  'перенос после потери способности');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);

/* ================= 2. Английское правило сообщения ================= */
const tp = 'game-lab/i18n/en-engine.js';
let t = fs.readFileSync(tp, 'utf8').replace(/\r\n/g, '\n');
if (!t.includes('they moved to the old discard')) {
  const anchor = `  rules: [`;
  t = t.replace(anchor, `  rules: [
    [/^(.+): в новом сбросе собраны все (\\d+) способностей — они перешли в старый сброс\\.$/, '$1: all $2 abilities are in the new discard — they moved to the old discard.'],`);
  fs.writeFileSync(tp, t, 'utf8');
  console.log('перевод сообщения добавлен');
}

/* ================= 3. Подсказка в интерфейсе ================= */
const ip = 'game-lab/web/index.html';
let h = fs.readFileSync(ip, 'utf8').replace(/\r\n/g, '\n');
const oldHelp = 'Свежий пул — карты, которые ещё не брали в руку. Пока он не пуст, сыгранные карты уходят в старый сброс. Когда свежий пул пуст, сыгранные карты уходят в новый сброс. Обмен возвращает карту из свежего пула, а когда он пуст — из старого сброса. Из нового сброса обменом возвращать нельзя.';
const newHelp = 'Свежий пул — карты, которые ещё не брали в руку. Пока он не пуст, сыгранные карты уходят в старый сброс. Когда свежий пул пуст, сыгранные карты уходят в новый сброс. Обмен возвращает карту из свежего пула, а когда он пуст — из старого сброса. Из нового сброса обменом возвращать нельзя. Когда в новом сбросе соберутся все 8 способностей персонажа, они автоматически переходят в старый сброс.';
if (h.includes(oldHelp)) {
  h = h.replace(oldHelp, newHelp);
  fs.writeFileSync(ip, h, 'utf8');
  console.log('html: подсказка обновлена');
}

/* 4. Перевод обновлённой подсказки */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
if (!u.includes("'Fresh pool: cards not yet taken into the hand. While the fresh pool is not empty, played cards go to the old discard. When the fresh pool is empty, played cards go to the new discard. Exchange returns a card from the fresh pool, and when it is empty from the old discard. Nothing can be returned from the new discard by exchange. When the new discard collects all 8 abilities of a character, they automatically move to the old discard.'")) {
  const lastBrace = u.lastIndexOf('};');
  let head = u.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  const key = newHelp;
  const val = 'Fresh pool: cards not yet taken into the hand. While the fresh pool is not empty, played cards go to the old discard. When the fresh pool is empty, played cards go to the new discard. Exchange returns a card from the fresh pool, and when it is empty from the old discard. Nothing can be returned from the new discard by exchange. When the new discard collects all 8 abilities of a character, they automatically move to the old discard.';
  u = head + "  '" + key + "': '" + val + "',\n" + u.slice(lastBrace);
  fs.writeFileSync(up, u, 'utf8');
  console.log('перевод подсказки добавлен');
}

/* ================= 5. Правила RU ================= */
const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');
const oldRule = "add('Пополнить руку можно только обменом артефакта: вернуть одну карту из свежего пула, а когда он пуст — из старого сброса, если в руке есть место по лимиту. Из нового сброса обменом возвращать нельзя. Брать карты из нового сброса умеет только «Инсайдерская сделка» Мирай.');";
const newRule = oldRule + `
add('');
add('Когда в новом сбросе соберутся все 8 способностей персонажа, они автоматически переходят в старый сброс — после этого их снова можно вернуть обменом.');`;
if (g.includes(oldRule) && !g.includes('все 8 способностей персонажа')) {
  g = g.replace(oldRule, newRule);
  fs.writeFileSync(gp, g, 'utf8');
  console.log('правила RU дополнены');
}

/* ================= 6. Правила EN ================= */
const rp = 'game-lab/tools/en/rules-en.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');
const oldEn = 'You can only refill your hand by exchanging an artifact: return one card from the fresh pool, and when it is empty from the old discard, if the hand limit allows. Nothing can be returned from the new discard by exchange. Only a special ability, Mirai\'s "Insider Deal", can take cards from the new discard.';
const newEn = oldEn + '\n\nWhen the new discard collects all 8 abilities of a character, they automatically move to the old discard, and can be returned by exchange again.';
if (r.includes(oldEn) && !r.includes('When the new discard collects all 8 abilities')) {
  r = r.replace(oldEn, newEn);
  fs.writeFileSync(rp, r, 'utf8');
  console.log('правила EN дополнены');
}
