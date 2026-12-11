import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `    [/^(.+) обменивает (.+) на энергию\\.$/, '$1 trades $2 for energy.'],`;

if (!s.includes(anchor)) throw new Error('не найдено правило обмена на энергию');

if (s.includes('trades $2 for $3 energy')) {
  console.log('уже есть');
} else {
  const extra =
    `    [/^(.+) обменивает (.+) на (\\d+) энергии\\.$/, '$1 trades $2 for $3 energy.'],\n` +
    `    [/^(.+) меняет (.+) на (\\d+) энергии и берёт способность «(.+)» из свежего пула\\.$/, '$1 trades $2 for $3 energy and takes the ability "$4" from the fresh pool.'],\n` +
    `    [/^(.+) меняет (.+) на (\\d+) энергии и берёт способность «(.+)» сверху старого сброса\\.$/, '$1 trades $2 for $3 energy and takes the ability "$4" from the top of the old discard pile.'],\n` +
    `    [/^(.+) меняет (.+) на (\\d+) энергии\\.$/, '$1 trades $2 for $3 energy.'],\n` +
    `    [/^Цель hits слабее на (\\d+)\\.$/, 'The target hits $1 weaker.'],\n` +
    `    [/^(.+) hits слабее на (\\d+)\\.$/, '$1 hits $2 weaker.'],\n`;

  s = s.replace(anchor, extra + anchor);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлены правила обмена Мага');
}
