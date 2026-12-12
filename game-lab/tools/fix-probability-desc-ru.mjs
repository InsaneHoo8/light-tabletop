import fs from 'node:fs';

const p = 'game-lab/tools/desc-from-ops.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (s.includes("case 'chooseFromDeck'")) {
  console.log('случай уже есть');
} else {
  const anchor = "      case 'lookDeck':";
  if (!s.includes(anchor)) throw new Error('не найдено описание просмотра колоды');

  const block = `      case 'chooseFromDeck': {
        var takeRu = op.take || 1;
        var wordRu = takeRu === 1 ? 'одну' : (takeRu === 2 ? 'две' : NUM(takeRu));
        return \`смотрит \${NUM(op.n || 3)} верхние карты колоды артефактов и берёт \${wordRu}, остальные остаются в колоде\`;
      }

`;

  s = s.replace(anchor, block + anchor);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлено описание выбора из колоды');
}
