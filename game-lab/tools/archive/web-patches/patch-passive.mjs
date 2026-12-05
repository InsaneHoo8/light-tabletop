import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. в списке персонажей слышно пассивку */
rep(`  function shortLine(c) {
    return c.full + '. ' + c.hp + ' здоровья, урон ' + c.dmg + ', энергия ' + c.mana + '.';
  }`,
  `  function shortLine(c) {
    return c.full + '. ' + c.hp + ' здоровья, урон ' + c.dmg + ', энергия ' + c.mana +
      '. Пассивка: ' + c.passive;
  }`,
  'пассивка в списке персонажей');

/* 2. пассивка в состоянии стола */
rep(`    parts.push('Обычная атака наносит ' + p.dmg + ' урона');`,
  `    parts.push('Обычная атака наносит ' + p.dmg + ' урона');
    parts.push('Ваша пассивка: ' + D.CHARACTERS[chosenIndex].passive);`,
  'пассивка в состоянии стола');

/* 3. клавиша P — пассивка и защита */
rep(`    if (key === 'h') { document.getElementById('help').scrollIntoView(); say('Помощь открыта.'); return; }`,
  `    if (key === 'p' && state) {
      var myCharP = D.CHARACTERS[chosenIndex];
      say('Вы играете за ' + myCharP.full + '. Пассивка: ' + myCharP.passive +
        ' Ёмкость щита ' + (myCharP.shieldCap || 5) + '.');
      return;
    }

    if (key === 'h') { document.getElementById('help').scrollIntoView(); say('Помощь открыта.'); return; }`,
  'клавиша P');

/* 4. строка про персонажа на экране боя */
rep(`  function beginDraft() {
    drafting = true;`,
  `  function showMyCharacter() {
    var c = D.CHARACTERS[chosenIndex];
    var line = document.getElementById('my-character');
    if (!line) return;
    line.textContent = 'Вы играете за ' + c.full + '. Здоровье ' + c.hp + ', урон обычной атаки ' +
      c.dmg + ', энергия ' + c.mana + ', рука ' + c.handLimit + ', ёмкость щита ' + (c.shieldCap || 5) +
      '. Пассивка: ' + c.passive;
  }

  function beginDraft() {
    drafting = true;
    showMyCharacter();`,
  'строка о персонаже');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
