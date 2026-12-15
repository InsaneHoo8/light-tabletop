import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (s.includes('Mutation:')) {
  console.log('уже есть');
} else {
  const anchor = `  rules: [`;
  s = s.replace(anchor, `  rules: [
    [/^Мутация: (.+) наносит и получает на 2 меньше до конца круга\\.$/, 'Mutation: $1 deals and takes 2 less until the end of the round.'],
    [/^Мутация: (.+) бьёт на 2 слабее\\.$/, 'Mutation: $1 deals 2 less damage.'],
    [/^Мутация: (.+) получает на 2 меньше\\.$/, 'Mutation: $1 takes 2 less damage.'],
    [/^Мутация спадает с (.+)\\.$/, 'Mutation wears off $1.'],
    [/^(.+) атакует (.+) и крадёт артефакт\\.$/, '$1 attacks $2 and steals an artifact.'],
    [/^(.+) крадёт (.+)\\.$/, '$1 steals $2.'],
    [/^Дымовая шашка: (.+) нельзя ударить обычной атакой и способностями до его следующего хода\\.$/, 'Smoke bomb: $1 cannot be hit by basic attacks or abilities until their next turn.'],
    [/^Дымовая шашка: удар не достигает (.+)\\.$/, 'Smoke bomb: the hit does not reach $1.'],
    [/^(.+) отменяет полученный урон\\.$/, '$1 cancels the incoming damage.'],`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правила добавлены');
}
