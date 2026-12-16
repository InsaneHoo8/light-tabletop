import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
let n = 0;

for (const field of ['noAttackBy', 'noAbilitiesBy', 'noArtifactsBy']) {
  const old = "' (' + q." + field + " + ')'";
  const neu = "' — ' + q." + field;
  if (s.includes(old)) {
    s = s.replace(old, neu);
    n++;
    console.log('ok: ' + field);
  }
}

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
