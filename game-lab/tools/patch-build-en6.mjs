import fs from 'node:fs';

const p = 'game-lab/tools/build-en.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old1 = `    if (ab.reaction) {
      copy.desc = describe(ab, enCards);
    } else {
      copy.desc = describe(ab, enCards);
    }`;
const neu1 = `    copy.desc = capitalize(describe(ab, enCards));`;

if (!s.includes(old1)) throw new Error('не найдена сборка описаний');
s = s.replace(old1, neu1);

const old2 = `  copy.desc = describeArtifact(a);`;
const neu2 = `  copy.desc = capitalize(describeArtifact(a));`;
if (!s.includes(old2)) throw new Error('не найдено описание артефакта');
s = s.replace(old2, neu2);

const anchor = `function translateAbilities(list) {`;
const helper = `/* описание начинается с заглавной буквы */
function capitalize(text) {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function translateAbilities(list) {`;
if (!s.includes(anchor)) throw new Error('не найдена функция описаний');
s = s.replace(anchor, helper);

fs.writeFileSync(p, s, 'utf8');
console.log('сборка: описания с заглавной буквы');
