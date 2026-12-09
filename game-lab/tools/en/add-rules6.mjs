import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `    [/^(.+) играет реакцию «(.+)»\\.$/, '$1 plays the reaction "$2".'],`;
if (!s.includes(anchor)) throw new Error('не найдено правило реакции');

if (s.includes('chooses: ')) {
  console.log('уже есть');
} else {
  const extra =
    `    [/^(.+) выбирает: (.+)\\.$/, '$1 chooses: $2.'],\n` +
    `    [/^(.+): (.+) выбирает — (.+)\\.$/, '$1: $2 chooses — $3.'],\n` +
    `    [/^Цель решает: отдать ресурсы или получить шесть урона\\.$/, 'The target decides: hand over resources or take six damage.'],\n` +
    `    [/^Сейчас нечего решать\\.$/, 'There is nothing to decide right now.'],\n` +
    `    [/^Сначала цель выбирает, отдать ресурсы или получить урон\\.$/, 'The target must first choose: hand over resources or take damage.'],\n` +
    `    [/^Нет такого варианта\\.$/, 'No such option.'],\n`;

  s = s.replace(anchor, extra + anchor);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлены правила выбора цели');
}
