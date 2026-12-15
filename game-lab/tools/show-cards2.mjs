import fs from 'node:fs';

const lines = fs.readFileSync('game-lab/arena/cards.js', 'utf8').split(/\r?\n/);
const ids = ['vspyshka', 'mutaciya', 'prevozmoganie', 'razh', 'parirovanie', 'dymovaya', 'luk', 'scan', 'pole', 'pereliv', 'fazovyi', 'veroyatnosti', 'lovkost'];
const chars = ['mag', 'grog', 'zhulien', 'omnis'];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const hitId = ids.some(function (id) { return line.indexOf("id: '" + id + "'") >= 0 || line.indexOf("art('" + id + "'") >= 0; });
  const hitChar = chars.some(function (id) { return line.indexOf("id: '" + id + "', name:") >= 0; });
  if (hitId || hitChar) console.log((i + 1) + ': ' + line.trim());
}
