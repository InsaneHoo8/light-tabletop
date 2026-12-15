import fs from 'node:fs';

const lines = fs.readFileSync('game-lab/arena/cards.js', 'utf8').split(/\r?\n/);
lines.forEach(function (l, i) {
  if (l.indexOf("id: 'etkora'") >= 0 || l.indexOf("id: 'klinok'") >= 0 || l.indexOf("id: 'volna'") >= 0 || l.indexOf("id: 'psihkoz'") >= 0 || l.indexOf('Ворованные') >= 0) {
    console.log((i + 1) + ': ' + l.trim());
  }
});
