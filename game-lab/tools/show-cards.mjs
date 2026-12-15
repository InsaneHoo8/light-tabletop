import fs from 'node:fs';

const lines = fs.readFileSync('game-lab/arena/cards.js', 'utf8').split(/\r?\n/);
const ids = ['overdrive', 'vzlom', 'virus', 'podmena', 'perezagruzka', 'faervol', 'zakuska', 'pyanaya', 'draka', 'sindrom', 'strim', 'donat', 'mirny', 'ukaz'];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  for (const id of ids) {
    if (line.indexOf("id: '" + id + "'") >= 0 || line.indexOf("art('" + id + "'") >= 0) {
      console.log((i + 1) + ': ' + line.trim());
      break;
    }
  }
}
