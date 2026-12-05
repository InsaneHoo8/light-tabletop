import fs from 'node:fs';

const p = 'game-lab/web/selftest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/* события наведения: в настоящем браузере приходит mouseover, а не mouseenter */
s = s.split("secondLabel.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))")
  .join("secondLabel.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))");
s = s.split("botsLabel.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))")
  .join("botsLabel.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))");

fs.writeFileSync(p, s, 'utf8');
console.log('тест: события наведения исправлены');
