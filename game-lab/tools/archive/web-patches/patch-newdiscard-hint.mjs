import fs from 'node:fs';

const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
const old = `      '. Новый сброс: ' + names(me.newDiscard) +
      ' — обменом оттуда возвращать нельзя. Сейчас обмен вернёт: ' + returnNow + '.';`;
const neu = `      '. Новый сброс: ' + names(me.newDiscard) + ' (' + me.newDiscard.length + ' из 8)' +
      ' — обменом оттуда возвращать нельзя; когда соберутся все 8, они перейдут в старый сброс. Сейчас обмен вернёт: ' + returnNow + '.';`;
if (!a.includes(old)) throw new Error('не найдена строка новых пулов');
a = a.replace(old, neu);
fs.writeFileSync(ap, a, 'utf8');
console.log('подсказка о новом сбросе обновлена');

const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const key = ' — обменом оттуда возвращать нельзя; когда соберутся все 8, они перейдут в старый сброс. Сейчас обмен вернёт: ';
if (!u.includes("'" + key + "'")) {
  const lastBrace = u.lastIndexOf('};');
  let head = u.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + "  '" + key + "': ' — nothing can be returned from it by exchange; when all 8 are collected, they move to the old discard. Exchange will now return: ',\n" + u.slice(lastBrace);
  if (!u.includes("' из 8)'")) {
    const lb = u.lastIndexOf('};');
    let h2 = u.slice(0, lb);
    if (!h2.trimEnd().endsWith(',')) h2 = h2.trimEnd() + ',\n';
    u = h2 + "  ' из 8)': ' of 8)',\n" + u.slice(lb);
  }
  fs.writeFileSync(up, u, 'utf8');
  console.log('перевод обновлён');
}
