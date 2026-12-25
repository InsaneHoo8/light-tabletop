import fs from 'node:fs';

const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');
if (!g.includes('## Краткие описания и подробности')) {
  const anchor = "add('## Порядок расчёта');";
  const block = `add('## Краткие описания и подробности');
add('');
add('В игре у карт короткие описания; полные формулировки и мелкие условия — в разделах «Персонажи» и «Артефакты». Ниже — общие правила, которые в кратких описаниях не повторяются.');
add('');
add('- **Требование артефакта.** Если для карты указано, что нужен артефакт в руке (например, «Распаковка на стриме» или «Закуска»), без нужного количества артефактов она не применяется.');
add('- **Ограничения чисел.** Нельзя украсть, сбросить или отнять больше, чем есть у цели; урон, лечение, энергия и менталка не выходят за ноль и потолок. Если щита меньше, чем срезает карта, срезается весь щит.');
add('- **Бесплатные карты.** Надписи «не расходует действие» и «не тратит ход» означают, что карта не завершает ход.');
add('- **Направленный урон и аое.** Обычная атака и карта с выбранной целью — направленный урон. Урон по всем противникам или соседям — аое; он не считается направленным (например, не вызывает ответный урон «Хмельного барьера»).');
add('- **Реакции.** «Парирование рапирой», «Пьяная траектория» и «Фазовый сдвиг» сами срабатывают только при смертельном уроне; в свой ход их можно применить вручную, если есть подходящий последний урон. «Золотой парашют» срабатывает сам при низком здоровье. Реакция не тратит действие.');
add('- **Скан.** «Аналитический скан» держится до конца вашего следующего хода; пока он есть, аое-урон способностью или артефактом даёт дополнительное действие, которое можно потратить только на отсканированную цель.');
add('');
`;
  if (!g.includes(anchor)) throw new Error('не найден раздел порядка расчёта');
  g = g.replace(anchor, block + anchor);
  fs.writeFileSync(gp, g, 'utf8');
  console.log('RU правила: раздел о кратких описаниях добавлен');
}

const rp = 'game-lab/tools/en/rules-en.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');
if (!r.includes('## Short descriptions and details')) {
  const anchor = '## Resolution order';
  const block = `## Short descriptions and details

In the game, cards have short texts; full wording and edge cases are in Characters and Artifacts. The following general rules are not repeated on cards:

- **Artifact requirement.** If a card requires artifacts in hand (for example Unboxing on Stream or Snack), it cannot be used without the required number of artifacts.
- **Numeric limits.** You cannot steal, discard, or remove more than the target has; damage, healing, energy, and mental never go below zero or above the cap. If the shield is smaller than the amount a card cuts, the whole shield is cut.
- **Free cards.** "Does not spend an action" and "does not spend a turn" mean the card does not end the turn.
- **Directed damage and area damage.** A basic attack and a card with a chosen target are directed damage. Damage to all opponents or neighbours is area damage; it does not count as directed (for example, it does not trigger the Drunken Barrier's retaliation).
- **Reactions.** Parry with a Rapier, Drunken Trajectory, and Phase Shift trigger automatically only on lethal damage; on their own turn they can be used manually if a suitable last hit exists. Golden Parachute triggers automatically at low health. A reaction does not spend an action.
- **Scan.** Analytical Scan lasts until the end of your next turn; while it is active, area damage from an ability or artifact grants an extra action that can only be spent on the scanned target.

`;
  if (!r.includes(anchor)) throw new Error('не найден EN раздел порядка расчёта');
  r = r.replace(anchor, block + anchor);
  fs.writeFileSync(rp, r, 'utf8');
  console.log('EN правила: раздел о кратких описаниях добавлен');
}
