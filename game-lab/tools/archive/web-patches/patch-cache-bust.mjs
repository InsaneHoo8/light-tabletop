import fs from 'node:fs';

const p = 'game-lab/web/index.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
const tag = stamp + '-2';

s = s.replace(/<link rel="stylesheet" href="style\.css[^"]*">/, '<link rel="stylesheet" href="style.css?v=' + tag + '">');
s = s.replace(/<script src="bundle\.js[^"]*"><\/script>/, '<script src="bundle.js?v=' + tag + '"></script>');
s = s.replace(/<script src="app\.js[^"]*"><\/script>/, '<script src="app.js?v=' + tag + '"></script>');

fs.writeFileSync(p, s, 'utf8');
console.log('к ссылкам на файлы добавлена метка версии: ' + tag);
