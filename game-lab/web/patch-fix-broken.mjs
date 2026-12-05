import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/* убираем остатки старого selectedIndex и showCharacter */
const broken = `  function selectedIndex() {
    return chosenIndex;
  }


    var checked = el.charList.querySelector('input[name="character"]:checked');
    return checked ? Number(checked.value) : 0;
  }

  function showCharacter() {
    var c = D.CHARACTERS[selectedIndex()];
    el.charInfo.textContent = c.full + '. Мир: ' + D.WORLDS[c.world] +
      '. Здоровье ' + c.hp + ', урон обычной атаки ' + c.dmg + ', менталка ' + c.mental +
      ', энергия ' + c.mana + ', рука ' + c.handLimit + ', ёмкость щита ' + (c.shieldCap || 5) +
      '. Пассивка: ' + c.passive;
  }
`;

const fixed = `  function selectedIndex() {
    return chosenIndex;
  }
`;

if (!s.includes(broken)) throw new Error('не найден повреждённый участок');
s = s.replace(broken, fixed);

/* клавиша N ставит фокус на первого персонажа-кнопку */
const nOld = "var firstChar = document.querySelector('input[name=\"character\"]'); if (firstChar) firstChar.focus(); return; }";
const nNew = "var firstChar = document.querySelector('button.char'); if (firstChar) firstChar.focus(); return; }";

if (!s.includes(nOld)) throw new Error('не найдена клавиша N');
s = s.replace(nOld, nNew);

fs.writeFileSync(p, s, 'utf8');
console.log('остатки убраны');
