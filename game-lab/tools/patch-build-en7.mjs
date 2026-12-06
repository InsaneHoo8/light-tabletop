import fs from 'node:fs';

const p = 'game-lab/tools/build-en.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* правила могут быть регулярками: берём их исходник */
rep(`const rulesJson = JSON.stringify(
  (enEngine.rules || []).map(function (r) { return [String(r[0]), r[1]]; })
);`,
  `const rulesJson = JSON.stringify(
  (enEngine.rules || []).map(function (r) {
    var pattern = r[0] instanceof RegExp ? r[0].source : String(r[0]);
    return [pattern, r[1]];
  })
);`,
  'исходники регулярок');

/* перевод по предложениям */
rep(`parts.push('  function translateOne(text) {');
parts.push('    if (!text) return text;');
parts.push('    if (EN_PHRASES[text]) return EN_PHRASES[text];');
parts.push('    for (var i = 0; i < EN_RULES.length; i++) {');
parts.push('      var re = new RegExp(EN_RULES[i][0]);');
parts.push('      if (re.test(text)) return text.replace(re, EN_RULES[i][1]);');
parts.push('    }');
parts.push('    return text;');
parts.push('  }');`,
  `parts.push('  function translateSentence(sentence) {');
parts.push('    for (var i = 0; i < EN_RULES.length; i++) {');
parts.push('      var re = new RegExp(EN_RULES[i][0]);');
parts.push('      if (re.test(sentence)) return sentence.replace(re, EN_RULES[i][1]);');
parts.push('    }');
parts.push('    return sentence;');
parts.push('  }');
parts.push('');
parts.push('  function translateOne(text) {');
parts.push('    if (!text) return text;');
parts.push('    if (EN_PHRASES[text]) return EN_PHRASES[text];');
parts.push('    var parts = String(text).split(/(?<=\\\\.)\\\\s+/);');
parts.push('    for (var i = 0; i < parts.length; i++) parts[i] = translateSentence(parts[i]);');
parts.push('    return parts.join(" ");');
parts.push('  }');`,
  'перевод по предложениям');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
