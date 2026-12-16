import fs from 'node:fs';

let hp = 'game-lab/web/index.html';
let h = fs.readFileSync(hp, 'utf8').replace(/\r\n/g, '\n');
h = h.replace(/<tbody id="table-body" role="list"><\/tbody>/g, '<tbody id="table-body"></tbody>');
h = h.replace(/<tbody id="buffs-body" role="list"><\/tbody>/g, '<tbody id="buffs-body"></tbody>');
h = h.replace(/<tbody id="pools-body" role="list"><\/tbody>/g, '<tbody id="pools-body"></tbody>');
fs.writeFileSync(hp, h, 'utf8');

const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
a = a.replace("    tr.setAttribute('role', 'listitem');\n", '');
fs.writeFileSync(ap, a, 'utf8');
console.log('строки без лишней роли');
