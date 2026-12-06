import fs from 'node:fs';

const p = 'game-lab/docs/Мир и лор/History of the Worlds.md';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const start = s.indexOf('## Chaos');
const end = s.indexOf('## Four different worlds');
if (start < 0 || end < 0) throw new Error('не найдены границы раздела Chaos');

const newSection = `## Chaos

It did not start with a war, and it did not start with heroes. It started with Chaos.

Nobody knows what Chaos is. Its nature remains the subject of endless arguments, guesses and frankly dubious theories. Some consider it a primordial force that existed before space and time appeared. Others — a being with a will of its own, but utterly alien to the usual understanding of consciousness. A third camp holds that Chaos is an anomaly, an error in the very fabric of creation, something that should not have existed and yet somehow does.

Few get the chance — or, depending on circumstances, the misfortune — to encounter the manifestations of Chaos firsthand. Its influence can touch the very foundations of worlds: change fundamental laws of nature, distort the familiar order of things and turn what seemed unshakeable into something entirely different. Sometimes the aftermath of such manifestations becomes the beginning of a new era. Sometimes it becomes the end of a whole world. And sometimes the changes are purely decorative: fundamental alterations visible to everyone, yet affecting nothing at all.

It is impossible to tell whether Chaos follows any logic, pursues any goals, or whether all its manifestations are merely a natural consequence of its nature. Perhaps it creates and destroys worlds of its own will. Perhaps everything that happens is merely the blind consequence of its existence.

In any case, if something in the fabric of reality has gone wrong and yet somehow keeps working, sooner or later somebody is bound to remember Chaos.

`;

s = s.slice(0, start) + newSection + s.slice(end);
fs.writeFileSync(p, s, 'utf8');
console.log('английский лор: раздел Chaos заменён');
