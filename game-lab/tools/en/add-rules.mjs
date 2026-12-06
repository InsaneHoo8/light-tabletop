import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = '  rules: [\n';

const extra = `  rules: [
    /* особые случаи, которые должны срабатывать раньше общих правил */
    [/^(.+) меняется: отдаёт (.+) и берёт (.+)\\.$/, '$1 swaps: gives away $2 and takes $3.'],
    [/^(.+) сбрасывает контроль и запреты\\.$/, '$1 clears control effects and bans.'],
    [/^(.+) восстанавливает (\\d+) способности без действия\\.$/, '$1 recovers $2 abilities without spending an action.'],
    [/^Партия окончена, победил (.+)\\.$/, '$1 wins the game.'],
    [/^Партия окончена, ничья\\.$/, 'The game is over: a draw.'],
    [/^Ничья\\.$/, 'A draw.'],
    [/^(.+) наносит (.+) урона (.+)\\.$/, '$1 deals $2 damage to $3.'],
`;

if (s.includes('особые случаи')) {
  console.log('особые правила уже есть');
} else {
  s = s.replace(anchor, extra);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлены особые правила');
}
