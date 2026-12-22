import fs from 'node:fs';

/* RU rules generator */
const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');
const anchorRu = "add('## Особые механики');";
if (!g.includes('## Анти-бутерброд')) {
  if (!g.includes(anchorRu)) throw new Error('не найден раздел особых механик');
  g = g.replace(anchorRu, `add('## Анти-бутерброд');
add('');
add('Если по одному игроку подряд наносят урон три разных героя (урон по щиту тоже считается), то на своём следующем ходу этот игрок выбирает один из трёх баффов:');
add('');
add('- **+2 к урону** на этот ход.');
add('- **Получаемый урон меньше на 2** до следующего хода.');
add('- **Артефакты:** взятие артефакта даёт 2 артефакта, а артефакты стоят на 2 менталки меньше в этот ход.');
add('');
add('Если один и тот же игрок бьёт несколько раз подряд, это не считается тремя героями. Серия сбрасывается в начале хода цели.');
add('');

` + anchorRu);
  fs.writeFileSync(gp, g, 'utf8');
  console.log('RU правила анти-бутерброда добавлены');
}

/* EN rules markdown */
const rp = 'game-lab/tools/en/rules-en.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');
const anchorEn = '## Special mechanics';
if (!r.includes('## Anti-sandwich')) {
  if (!r.includes(anchorEn)) throw new Error('не найден EN раздел особых механик');
  r = r.replace(anchorEn, `## Anti-sandwich

If three different heroes in a row deal damage to the same player (damage absorbed by shield also counts), then on their next turn that player chooses one of three buffs:

- **+2 damage** during that turn.
- **Incoming damage reduced by 2** until their next turn.
- **Artifacts:** taking an artifact gives 2 artifacts, and artifacts cost 2 mental less during that turn.

If the same player hits several times in a row, it does not count as three heroes. The streak resets at the start of the target's turn.

` + anchorEn);
  fs.writeFileSync(rp, r, 'utf8');
  console.log('EN правила анти-бутерброда добавлены');
}
