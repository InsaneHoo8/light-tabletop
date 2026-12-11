import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const additions = {
  'обязан атаковать ': 'must attack ',
  ', но не ': ', but not ',
  'не может бить ': 'cannot hit ',
  'нет эффектов': 'no effects',
  'выбыл': 'eliminated',
  'щит ': 'shield ',
  ' из ': ' of ',
  'урон +': 'damage +',
  ' всем': ' to all',
  'получаемый урон минус ': 'incoming damage minus ',
  'бьёт слабее на ': 'hits weaker by ',
  'отложенный урон ': 'delayed damage ',
  'метка контракта: лечит бьющего на ': 'contract mark: heals the attacker for ',
  'пропустит следующий ход': 'will skip the next turn',
  'запрет обычной атаки': 'basic attacks banned',
  'запрет способностей': 'abilities banned',
  'запрет артефактов': 'artifacts banned',
  'карты дороже на ': 'cards cost more by ',
  'следующий удар заблокирован': 'next hit is blocked',
  'ещё действий: ': 'extra actions: ',
  'соседа': 'a neighbour',
  'Состояния': 'States',
  'Что сейчас действует на каждом бойце: усиления, запреты, метки и пропуски.':
    'What is currently active on each fighter: buffs, bans, marks and skips.',
  'Бафы и дебафы участников': 'Buffs and debuffs of the participants',
  'Боец': 'Fighter',
  'Состояния участника': 'States'
};

const lastBrace = s.lastIndexOf('};');
if (lastBrace < 0) throw new Error('не найден конец словаря');

let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (s.includes("'" + ru + "'")) { console.log('уже есть: ' + JSON.stringify(ru)); continue; }
  extra += "  '" + ru.replace(/'/g, "\\'") + "': '" + en.replace(/'/g, "\\'") + "',\n";
}

if (extra) {
  let head = s.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  s = head + extra + s.slice(lastBrace);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлено переводов: ' + (extra.match(/\n/g) || []).length);
}
