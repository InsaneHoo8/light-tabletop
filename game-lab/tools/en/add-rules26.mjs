import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (s.includes('already placed a turn skip')) {
  console.log('уже есть');
} else {
  const anchor = `  rules: [`;
  if (!s.includes(anchor)) throw new Error('не найдено начало правил');
  s = s.replace(anchor, `  rules: [
    [/^Пропуск хода уже наложен в этом ходу\\.$/, 'A turn skip has already been placed this turn.'],
    [/^(.+) уже наложил пропуск хода в этом ходу\\.$/, '$1 already placed a turn skip this turn.'],`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правила добавлены');
}
