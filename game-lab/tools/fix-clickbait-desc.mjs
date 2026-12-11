import fs from 'node:fs';

/* 1. Английское описание принуждения */
const dp = 'game-lab/tools/en/desc-en.mjs';
let d = fs.readFileSync(dp, 'utf8').replace(/\r\n/g, '\n');

const old = `    case 'forceAttack':
    case 'attackNeighbor':
      return 'the target must attack a neighbour';`;
const neu = `    case 'forceAttack':
      return 'the target must attack a neighbour';

    case 'attackNeighbor':
      return 'the target must attack a neighbour, but not you';`;

if (d.includes(old)) {
  d = d.replace(old, neu);
  fs.writeFileSync(dp, d, 'utf8');
  console.log('описание: уточнено принуждение');
} else {
  console.log('описание не найдено');
}

/* 2. Русское описание в генераторе описаний (для документов) */
const gp = 'game-lab/tools/desc-from-ops.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');

const oldRu = `      case 'forceAttack':
      case 'attackNeighbor':
        return 'цель обязана атаковать соседа';`;
const newRu = `      case 'forceAttack':
        return 'цель обязана атаковать соседа';

      case 'attackNeighbor':
        return 'цель обязана атаковать соседа, но не вас';`;

if (g.includes(oldRu)) {
  g = g.replace(oldRu, newRu);
  fs.writeFileSync(gp, g, 'utf8');
  console.log('русское описание: уточнено');
} else {
  console.log('русское описание не найдено');
}
