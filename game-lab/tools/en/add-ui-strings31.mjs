import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const additions = {
  'Способности по пулам': 'Abilities by pile',
  'Свежий пул — карты, которые ещё не брали в руку. Пока он не пуст, сыгранные карты уходят в старый сброс. Когда свежий пул пуст, сыгранные карты уходят в новый сброс. Обмен возвращает карту из свежего пула, а когда он пуст — из старого сброса. Из нового сброса обменом возвращать нельзя.':
    'Fresh pool: cards not yet taken into the hand. While the fresh pool is not empty, played cards go to the old discard. When the fresh pool is empty, played cards go to the new discard. Exchange returns a card from the fresh pool, and when it is empty from the old discard. Nothing can be returned from the new discard by exchange.',
  'Сколько способностей в руке и в пулах у каждого бойца': 'How many abilities each fighter has in hand and in the piles',
  'В руке': 'In hand',
  'Свежий пул': 'Fresh pool',
  'Старый сброс': 'Old discard',
  'Новый сброс': 'New discard',
  ' (наложил ': ' (applied by ',
  'системный аудит: урон от ': 'system audit: damage from ',
  'не может наносить урон ': 'cannot deal damage to ',
  ' (гравитационная ловушка)': ' (gravity trap)',
  'Ваши способности. В руке: ': 'Your abilities. In hand: ',
  '. Свежий пул: ': '. Fresh pool: ',
  '. Старый сброс: ': '. Old discard: ',
  '. Новый сброс: ': '. New discard: ',
  ' — обменом оттуда возвращать нельзя. Сейчас обмен вернёт: ': ' — nothing can be returned from it by exchange. Exchange will now return: ',
  ' (свежий пул)': ' (fresh pool)',
  ' (старый сброс)': ' (old discard)',
  'ничего': 'nothing',
  'Способности по пулам: свежий пул ': 'Abilities by pile: fresh pool ',
  ', старый сброс ': ', old discard ',
  ', новый сброс ': ', new discard ',
  '. Обмен возвращает из свежего пула, а когда он пуст — из старого сброса; из нового сброса нельзя': '. Exchange returns from the fresh pool, and when it is empty from the old discard; the new discard cannot be used',
  'Вернуть способность: ': 'Return ability: ',
  'старый сброс': 'old discard',
  'новый сброс': 'new discard',
  'В новом сбросе ': 'In the new discard: ',
  ' — обменом вернуть нельзя': ' — exchange cannot return them',
  ' карт: обменом их вернуть нельзя.': ' cards: exchange cannot return them.',
  'Мирай': 'Mirai'
};

const lastBrace = u.lastIndexOf('};');
let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (u.includes("'" + ru + "'")) { console.log('уже есть: ' + ru); continue; }
  extra += "  '" + ru + "': '" + en.replace(/'/g, "\\'") + "',\n";
}
if (extra) {
  let head = u.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lastBrace);
  fs.writeFileSync(p, u, 'utf8');
  console.log('переводы добавлены');
}
