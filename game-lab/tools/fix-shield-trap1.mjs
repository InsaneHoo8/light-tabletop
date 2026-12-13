import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Снижение урона применяется до щита */
rep(`  if (!opts.pierce && dmg > 0) {
    if (t.shield > 0) {`,
  `  /* снижение урона срабатывает раньше щита: щит получает уже уменьшенный урон */
  if (dmg > 0 && t.reduce > 0) {
    var cutEarly = Math.min(t.reduce, dmg);
    dmg = Math.max(1, dmg - cutEarly);
    events.push('Защита ' + t.gen + ' гасит ' + cutEarly + '.');
  }

  if (!opts.pierce && dmg > 0) {
    if (t.shield > 0) {`,
  'снижение до щита');

/* убираем старый блок снижения после щита */
rep(`  if (dmg > 0 && t.reduce > 0) {
    var cut = Math.min(t.reduce, dmg);
    dmg = Math.max(1, dmg - cut);
    events.push('Защита ' + t.gen + ' гасит ' + cut + '.');
  }

`, '', 'старый блок убран');

/* 2. Ловушка: запрет вредить именно владельцу */
rep(`      case 'noAttackNeighbors':
        var nb = neighbors(s, actor.idx);
        for (var nn = 0; nn < nb.length; nn++) s.players[nb[nn]].noAttack = 1;
        break;`,
  `      case 'noAttackNeighbors': {
        var nb = neighbors(s, actor.idx);
        for (var nn = 0; nn < nb.length; nn++) {
          var trapped = s.players[nb[nn]];
          trapped.noTargetIdx = actor.idx;
          trapped.noAttack = 1;
          events.push(trapped.name + ' не может наносить урон ' + actor.gen + '.');
        }
        break;
      }`,
  'ловушка: запрет на владельца');

rep(`    noTakeArtifacts: 0,`, `    noTakeArtifacts: 0,
    noTargetIdx: null,`, 'поле запрета цели');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
