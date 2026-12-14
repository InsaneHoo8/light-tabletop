import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (s.includes('Audit: damage to')) {
  console.log('уже есть');
} else {
  const anchor = `  rules: [`;
  const rules = `  rules: [
    [/^Аудит: (.+) получает от (.+) на (\\d+) больше урона\\.$/, 'Audit: $1 takes $3 more damage from $2.'],
    [/^Аудит: урон по (.+) увеличен на (\\d+)\\.$/, 'Audit: damage to $1 is increased by $2.'],
    [/^(.+) забирает (\\d+) менталки у (.+)\\.$/, '$1 steals $2 mental from $3.'],
    [/^Метка контракта на (.+): урон по ней лечит на (\\d+)\\.$/, 'Contract mark on $1: damage to them heals for $2.'],
    [/^(.+) смотрит, какие способности можно взять\\.$/, '$1 looks through the abilities available to take.'],
    [/^(.+) берёт «(.+)» из пула\\.$/, '$1 takes "$2" from the pool.'],
    [/^(.+) берёт «(.+)» из доступного сброса\\.$/, '$1 takes "$2" from the available discard.'],
    [/^(.+) берёт «(.+)» из недоступного сброса\\.$/, '$1 takes "$2" from the locked discard.'],
    [/^(.+) не может отдать ресурсы: только шесть урона\\.$/, '$1 cannot give resources: six damage only.'],
    [/^Этот вариант недоступен: у цели нет нужных ресурсов\\.$/, 'That option is unavailable: the target lacks the required resources.'],
    [/^(.+): выбирать не из чего\\.$/, '$1: nothing to choose from.'],
`;
  s = s.replace(anchor, rules);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правила добавлены');
}
