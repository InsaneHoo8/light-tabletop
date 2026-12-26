import fs from 'node:fs';

const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
a = a.replace("KeyH: 'h', KeyS: 's', KeyR: 'r', KeyN: 'n', KeyC: 'c', KeyM: 'm', KeyP: 'p'",
  "KeyH: 'h', KeyS: 's', KeyR: 'r', KeyN: 'n', KeyC: 'c', KeyM: 'm', KeyP: 'p', KeyQ: 'q', KeyW: 'w', KeyE: 'e'");
if (!a.includes("KeyQ: 'q'")) throw new Error('не добавлены клавиши Q/W/E');
const old = `    if (key === 'h') { document.getElementById('help').scrollIntoView(); say('Помощь открыта.'); return; }
    if (key === 's' && state) { statusSummary(); return; }`;
const neu = `    if (key === 'h') { document.getElementById('help').scrollIntoView(); say('Помощь открыта.'); return; }
    if ((key === 'q' || key === 'w' || key === 'e') && state) {
      var statP = state.players[human];
      if (key === 'q') say('Здоровье ' + statP.hp + ' из ' + statP.maxHp + '.');
      else if (key === 'w') say('Менталка ' + statP.mental + ' из ' + statP.maxMental + '.');
      else say('Энергия ' + statP.mana + ' из ' + statP.maxMana + '.');
      return;
    }
    if (key === 's' && state) { statusSummary(); return; }`;
if (!a.includes(old)) throw new Error('не найдено место для горячих клавиш');
a = a.replace(old, neu);
fs.writeFileSync(ap, a, 'utf8');
console.log('app: Q/W/E добавлены');

const hp = 'game-lab/web/index.html';
let h = fs.readFileSync(hp, 'utf8').replace(/\r\n/g, '\n');
const oldHelp = '<li>R — повторить последнее сообщение.</li>';
const newHelp = '<li>Q — здоровье, W — менталка, E — энергия.</li>\n      ' + oldHelp;
if (!h.includes('Q — здоровье, W — менталка, E — энергия.')) {
  if (!h.includes(oldHelp)) throw new Error('не найден пункт помощи R');
  h = h.replace(oldHelp, newHelp);
  fs.writeFileSync(hp, h, 'utf8');
  console.log('html: помощь дополнена');
}

const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const adds = {
  'Менталка ': 'Mental ',
  'Энергия ': 'Energy ',
  'Q — здоровье, W — менталка, E — энергия.': 'Q — health, W — mental, E — energy.'
};
let extra = '';
for (const [ru, en] of Object.entries(adds)) {
  if (u.includes("'" + ru + "'")) continue;
  extra += "  '" + ru + "': '" + en.replace(/'/g, "\\'") + "',\n";
}
if (extra) {
  const lb = u.lastIndexOf('};');
  let head = u.slice(0, lb);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lb);
  fs.writeFileSync(up, u, 'utf8');
  console.log('EN UI ключи добавлены');
}
