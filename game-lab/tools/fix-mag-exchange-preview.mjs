import fs from 'node:fs';

const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
const old = `    /* Маг при обмене получает и энергию, и способность: выбирать нечего */
    if (p.charId === 'mag') {
      doApply('exchange', { artifact: index });
      return;
    }`;
const neu = `    /* Маг при обмене получает и энергию, и способность: показываем, что именно получит */
    if (p.charId === 'mag') {
      var magArt = E.artifactById(p.hand[index]);
      var magNext = p.pool.length ? p.pool[p.pool.length - 1] : (p.oldDiscard.length ? p.oldDiscard[p.oldDiscard.length - 1] : null);
      var magSource = p.pool.length ? 'свежий пул' : (p.oldDiscard.length ? 'старый сброс' : '');
      var magHandFull = p.abilities.filter(function (ab) { return !ab.stolen; }).length >= p.handLimit;
      var magLabel;
      if (!magHandFull && magNext) {
        magLabel = 'Обменять «' + magArt.name + '»: Маг получит энергию и способность «' + magNext.name + '» (' + magSource + ')';
      } else if (magHandFull) {
        magLabel = 'Обменять «' + magArt.name + '»: Маг получит только энергию: рука способностей полна';
      } else {
        magLabel = 'Обменять «' + magArt.name + '»: Маг получит только энергию: возвращать нечего';
      }
      menu([{ label: magLabel, run: function () { doApply('exchange', { artifact: index }); } }], 'Что получить за артефакт?');
      return;
    }`;
if (!a.includes(old)) throw new Error('не найден обмен Мага в app');
a = a.replace(old, neu);
fs.writeFileSync(ap, a, 'utf8');
console.log('app: подтверждение обмена Мага с показом способности');

const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const adds = {
  'Обменять «': 'Exchange "',
  '»: Маг получит энергию и способность «': '": Mad Mage will get energy and the ability "',
  '» (': '" (',
  '»: Маг получит только энергию: рука способностей полна': '": Mad Mage will get only energy: ability hand is full',
  '»: Маг получит только энергию: возвращать нечего': '": Mad Mage will get only energy: nothing to return'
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
