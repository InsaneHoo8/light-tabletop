import fs from 'node:fs';

/* ============ 1. Описание скана ============ */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const oldDesc = "desc: 'тратит действие; цель теряет две менталки; вы видите её артефакты и способности; на цели остаётся скан до конца вашего следующего хода: если в свой ход вы нанесёте аое-урон способностью или артефактом, то получите дополнительное действие, которое можно потратить только на отсканированную цель'";
const newDesc = "desc: 'тратит действие; цель теряет две менталки; вы видите её артефакты и способности; до конца вашего следующего хода на ней остаётся скан: аое-урон по ней способностью или артефактом даёт вам дополнительное действие, которое можно потратить только на направленное действие (атаку, способность или артефакт) по этой цели; аое-способности для этого действия не подходят'";
if (!c.includes(oldDesc)) throw new Error('не найдено подробное описание скана');
c = c.replace(oldDesc, newDesc);
const oldShort = '"Аналитический скан": "цель теряет 2 менталки; вы видите её руку; аое-урон даёт дополнительное действие против неё до конца вашего следующего хода"';
const newShort = '"Аналитический скан": "цель теряет 2 менталки; вы видите её руку; до конца вашего следующего хода аое-урон по ней даёт дополнительное действие только для направленного действия по ней"';
if (!c.includes(oldShort)) throw new Error('не найдено краткое описание скана');
c = c.replace(oldShort, newShort);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: описание скана уточнено');

/* ============ 2. Правила скана ============ */
const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');
const oldRule = "add('- **Скан.** «Аналитический скан» держится до конца вашего следующего хода; пока он есть, аое-урон способностью или артефактом даёт дополнительное действие, которое можно потратить только на отсканированную цель.');";
const newRule = "add('- **Скан.** «Аналитический скан» держится до конца вашего следующего хода. Пока скан на цели, аое-урон способностью или артефактом, который реально задел эту цель, даёт вам дополнительное действие. Это действие можно потратить только на направленное действие (атаку, способность или артефакт) по отсканированной цели; аое-способности для него не подходят.');";
if (!g.includes(oldRule)) throw new Error('не найдено правило скана RU');
g = g.replace(oldRule, newRule);
fs.writeFileSync(gp, g, 'utf8');
console.log('правило скана RU уточнено');

const rp = 'game-lab/tools/en/rules-en.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');
const oldEn = "- **Scan.** Analytical Scan lasts until the end of your next turn; while it is active, area damage from an ability or artifact grants an extra action that can only be spent on the scanned target.";
const newEn = "- **Scan.** Analytical Scan lasts until the end of your next turn. While the target is scanned, area damage from an ability or artifact that actually hit that target grants you an extra action. This action can only be spent on a directed action (attack, ability, or artifact) against the scanned target; area abilities cannot be used for it.";
if (!r.includes(oldEn)) throw new Error('не найдено правило скана EN');
r = r.replace(oldEn, newEn);
fs.writeFileSync(rp, r, 'utf8');
console.log('правило скана EN уточнено');
