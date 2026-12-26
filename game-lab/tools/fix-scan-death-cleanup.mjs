import fs from 'node:fs';

const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
const old = `    t.shield = 0;
    t.shieldCards = [];
  }
  return dmg;`;
const neu = `    t.shield = 0;
    t.shieldCards = [];
    /* сканы, наложенные выбывшим, снимаются; скан на самом выбывшем тоже */
    for (var scanDeadI = 0; scanDeadI < s.players.length; scanDeadI++) {
      var scanDeadQ = s.players[scanDeadI];
      if (scanDeadQ.scanOwner === t.idx) {
        scanDeadQ.scanOwner = null;
        scanDeadQ.scanDelay = 0;
        scanDeadQ.scanBonusUsed = false;
        if (t.scanBonusTarget === scanDeadI) t.scanBonusTarget = null;
      }
    }
    if (t.scanOwner !== null && t.scanOwner !== undefined) {
      var scanDeadOwner = s.players[t.scanOwner];
      if (scanDeadOwner && scanDeadOwner.scanBonusTarget === t.idx) scanDeadOwner.scanBonusTarget = null;
      t.scanOwner = null;
      t.scanDelay = 0;
      t.scanBonusUsed = false;
    }
  }
  return dmg;`;
if (!e.includes(old)) throw new Error('не найден блок смерти');
e = e.replace(old, neu);
fs.writeFileSync(ep, e, 'utf8');
console.log('движок: сканы снимаются при выбывании');

/* Интерфейс: не показывать скан от выбывшего */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
const oldUi = "if (q.scanOwner !== null && q.scanOwner !== undefined) list.push('аналитический скан (наложил ' + state.players[q.scanOwner].name + ')');";
const newUi = "if (q.scanOwner !== null && q.scanOwner !== undefined && state.players[q.scanOwner] && state.players[q.scanOwner].alive) list.push('аналитический скан (наложил ' + state.players[q.scanOwner].name + ')');";
if (!a.includes(oldUi)) throw new Error('не найдена строка скана в интерфейсе');
a = a.replace(oldUi, newUi);
fs.writeFileSync(ap, a, 'utf8');
console.log('интерфейс: скан не показывается от выбывшего');

/* Правила */
const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');
const oldRule = "add('- **Скан.** «Аналитический скан» даёт вам дополнительное действие в этот ход, которое можно потратить только на направленное действие (атаку, способность или артефакт) по выбранной цели.');";
const newRule = oldRule.replace("по выбранной цели.');", "по выбранной цели. Если наложивший скан выбывает, скан с цели снимается.');");
if (!g.includes(oldRule)) throw new Error('не найдено правило скана RU');
g = g.replace(oldRule, newRule);
fs.writeFileSync(gp, g, 'utf8');

const rp = 'game-lab/tools/en/rules-en.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');
const oldEn = '- **Scan.** Analytical Scan gives you an extra action this turn that can only be spent on a directed action (attack, ability, or artifact) against the chosen target.';
const newEn = '- **Scan.** Analytical Scan gives you an extra action this turn that can only be spent on a directed action (attack, ability, or artifact) against the chosen target. If the player who applied the scan is eliminated, the scan is removed from the target.';
if (!r.includes(oldEn)) throw new Error('не найдено правило скана EN');
r = r.replace(oldEn, newEn);
fs.writeFileSync(rp, r, 'utf8');
console.log('правила скана уточнены');
