/* Дописывает английские лор-тексты персонажей в словарь en-cards. */

import fs from 'node:fs';

const p = 'game-lab/i18n/en-cards.js';
let s = fs.readFileSync(p, 'utf8');

const lore = {
  mirai: 'Mirai is a top manager on the board of the NeonTek corporation, used to turning war into a profitable business. To her the battlefield is just an open market full of aggressive competitors, whom it is easier to bankrupt or set against each other than to kill personally.',
  hrom: 'Chrom is a mercenary cyborg who paid for his remaining flesh with chrome plating and a contract without an end date. He takes orders only as long as they pay, and he values his own shield above any employer.',
  glyuk: 'Glitch is a netrunner who reads the city like an open port. He never enters a fight he has not already won remotely, and if the fight goes wrong, he simply disconnects, leaving the enemy with a broken connection and a bad mood.',
  borya: 'Borya is a bogatyr whom the epic heroes forgot to hand over to the museum. He still measures everything by the old rules: strength is in the shoulders, honor is in the word, and any bureaucracy gets a fist on the table.',
  lyusya: 'Lyusya is a streamer who turned a battlefield into content. She cares less about victory than about the audience: every strike must be spectacular, every comeback must go on air, and viewers must remember the name of the channel.',
  grigori: 'Grigori the Great is the president of superhumanity, who has outlived several governments and one religion of his own. He no longer believes in ideology, but he remembers perfectly well how people are swayed by decrees, sanctions and firm demand.',
  mag: 'The Mad Mage was the first at the academy to touch what should not be touched, and survived, which surprised him more than anyone. Since then, power has obeyed him poorly but regularly, and every experiment has become a public lesson in what not to repeat.',
  grog: 'Grog is a troll berserker from old fairy tales where trolls ate heroes. The heroes ended long ago, the fairy tales were rewritten, and Grog still walks forward, believing that a club is the most honest argument in any dispute.',
  zhulien: 'Julien is a thief-aristocrat from a family that squandered fortunes faster than they accumulated them. He is refined in speech and shameless in his pockets: to him someone else\u2019s artifact is not a crime, but a mistake of its owner.',
  omnis: 'Omnis is an intellect sphere assembled from fragments of several minds that argued with each other to the end. Now it calculates every move in advance and speaks in probabilities, and considers people not masters, but interesting variables.',
  heil: 'Commander "Vars Hale" is the last commander of the dreadnought fleet, still fighting under a flag that no longer exists. He trusts only a shield and a clear order, and considers diplomacy a waste of time that could be spent on armour.',
  etkora: 'Et\u2019Kora the xenomorph psion came from beyond the known worlds, where a mind is just a tool. She does not conquer the battlefield, she collects it: other people\u2019s thoughts, other people\u2019s abilities and someone else\u2019s picture of the world.'
};

let n = 0;
for (const [id, text] of Object.entries(lore)) {
  const marker = '    ' + id + ': {';
  const start = s.indexOf(marker);
  if (start < 0) throw new Error('не найден персонаж ' + id);

  const blockEnd = s.indexOf('    }', start);
  if (blockEnd < 0) throw new Error('не найден конец блока ' + id);

  const block = s.slice(start, blockEnd);
  if (block.includes('text:')) continue;

  const trimmed = block.replace(/\s*$/, '');
  const updated = trimmed + ",\n      text: '" + text.replace(/'/g, "\\'") + "'\n";

  s = s.slice(0, start) + updated + s.slice(blockEnd);
  n++;
}

fs.writeFileSync(p, s, 'utf8');
console.log('добавлено лор-текстов: ' + n);
