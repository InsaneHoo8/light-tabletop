import fs from 'node:fs';

/* 1. русский лор: последнее упоминание версии Земли */
const rp = 'game-lab/docs/Мир и лор/История миров.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');

const oldRu = 'единственным, что уцелело от версии Земли, которой больше нет';
const newRu = 'единственным, что уцелело от мира, которого больше нет';
if (!r.includes(oldRu)) throw new Error('не найдено упоминание в русском лоре');
r = r.replace(oldRu, newRu);
fs.writeFileSync(rp, r, 'utf8');
console.log('русский лор: последнее упоминание убрано');

/* 2. английский лор: заменить раздел про одну планету */
const ep = 'game-lab/docs/Мир и лор/History of the Worlds.md';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const start = e.indexOf('## One planet, four versions');
const end = e.indexOf('## The sausage in dough');
if (start < 0 || end < 0) throw new Error('не найдены границы раздела в английском лоре');

const newSection = `## Four different worlds

The Kingdoms of the Schism, Neonheim, the Star Consortium and Earth 404 share nothing: not the laws of nature, not their history, not even what counts as normal. One world casts spells, another installs implants, a third signs interstellar shipping contracts, a fourth approves permits. Even death works differently in each of them.

They have exactly one thing in common: all four ended up in the same basement. How and why, nobody knows. Some say Chaos pulled the worlds together, others that they were always close by and nobody had opened the door, a third camp considers the question meaningless. There is nobody to check with: whoever went to find out never came back.

`;

e = e.slice(0, start) + newSection + e.slice(end);

const pairs = [
  ['The Earth where magic beat gunpowder.', 'A world where magic beat gunpowder.'],
  ['The Earth where corporations outran governments.', 'A world where corporations outran governments.'],
  ['The Earth where spaceflight was agreed upon.', 'A world where spaceflight was agreed upon.'],
  ['The Earth where nothing changed, and that made it the scariest of all.', 'A world where nothing changed, and that made it the scariest of all.'],
  ['One day Chaos did something it had never done before: it moved the versions of Earth closer together.',
    'One day Chaos did something it had never done before: it brought four worlds into one place.'],
  ['Not merged, not united — just removed the distance. A door in an office basement on Earth 404 opened into all four worlds at once.',
    'Not merged, not united — just removed the distance. A door in an office basement on Earth 404 opened into the other three worlds at once.'],
  ['They are fighting over the right to consider their version of Earth the real one',
    'They are fighting over the right to consider their own world the real one'],
  ['the best-fed being in all four versions of Earth', 'the best-fed being in all four worlds'],
  ['the only thing left of a version of Earth that no longer exists', 'the only thing left of a world that no longer exists']
];

for (const [oldText, newText] of pairs) {
  if (!e.includes(oldText)) {
    console.log('не найдено (пропуск): ' + oldText.slice(0, 50));
    continue;
  }
  e = e.replace(oldText, newText);
}

fs.writeFileSync(ep, e, 'utf8');
console.log('английский лор обновлён');
