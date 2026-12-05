import fs from 'node:fs';

/* Справка на странице */
const ip = 'game-lab/web/index.html';
let h = fs.readFileSync(ip, 'utf8').replace(/\r\n/g, '\n');

const oldHelp = '<li>В начале боя вы собираете руку:';
const newHelp = '<li>Место за столом случайное: первым ходит не всегда вы.</li>\n      <li>В начале боя вы собираете руку:';

if (h.includes(oldHelp) && !h.includes('Место за столом случайное')) {
  h = h.replace(oldHelp, newHelp);
  fs.writeFileSync(ip, h, 'utf8');
  console.log('справка: случайное место');
}

/* README */
const rp = 'README.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');
const oldR = 'Перед боем вы собираете руку:';
const newR = 'Место за столом определяется случайно, поэтому первым ходите не всегда вы.\n\nПеред боем вы собираете руку:';

if (r.includes(oldR) && !r.includes('Место за столом определяется случайно')) {
  r = r.replace(oldR, newR);
  fs.writeFileSync(rp, r, 'utf8');
  console.log('README: случайное место');
}
