import fs from 'node:fs';

/* 1. Английские правила */
const ep = 'game-lab/i18n/en-engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

if (!e.includes('Pyanaya')) {
  const anchor = `  rules: [`;
  e = e.replace(anchor, `  rules: [
    [/^Нельзя направить удар в того, кто нанёс последний урон\\.$/, 'You cannot direct the hit at whoever dealt the last damage.'],
    [/^У Бори пока нет последнего полученного урона\\.$/, 'Borya has not taken any damage yet.'],
    [/^(.+) выбрал (.+) для сброса\\.$/, '$1 marked $2 for discard.'],
    [/^(.+) возвращает (\\d+) здоровья за последний урон\\.$/, '$1 recovers $2 health for the last damage.'],
    [/^Пьяная траектория: урон (\\d+) направлен в (.+)\\.$/, 'Drunk trajectory: $1 damage is redirected at $2.'],
    [/^(.+) сбрасывает все дебаффы\\.$/, '$1 clears all debuffs.'],
    [/^Нужно минимум (\\d+) артефакта в руке\\.$/, 'You need at least $1 artifacts in hand.'],
    [/^(.+) ещё не получал урон\\.$/, '$1 has not taken damage yet.'],`);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('английские правила добавлены');
}

/* 2. Отмена выбора сброса после первого выбранного */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
const old = `    if (state.pendingDeck && state.pendingDeck.actor === human && state.pendingDeck.chosen > 0) return false;`;
const neu = `    if (state.pendingDeck && state.pendingDeck.actor === human && state.pendingDeck.chosen > 0) return false;
    if (state.pendingDiscard && state.pendingDiscard.chosenIndices && state.pendingDiscard.chosenIndices.length > 0) return false;`;
if (!a.includes(old)) throw new Error('не найден запрет отмены');
a = a.replace(old, neu);
fs.writeFileSync(ap, a, 'utf8');
console.log('отмена сброса: после выбора нельзя');
