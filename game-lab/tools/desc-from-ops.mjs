/* Описание способности, собранное из её операций: чтобы в тексте всегда были числа. */

const NUM = (n) => String(n);

function whoText(who) {
  if (who === 'others') return 'всем противникам';
  if (who === 'othersNotTarget') return 'всем противникам, кроме цели';
  if (who === 'neighbors') return 'обоим соседям';
  if (who === 'self') return 'себе';
  return 'выбранной цели';
}

function plural(n, one, few, many) {
  const a = Math.abs(n) % 100;
  const b = Math.abs(n) % 10;
  if (a > 10 && a < 20) return many;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return few;
  return many;
}

const ONE = (n) => plural(n, 'единица', 'единицы', 'единиц');
const ACC = (n) => (n === 1 ? 'одну единицу' : NUM(n) + ' ' + ONE(n));
const DAT = (n) => (n === 1 ? 'одной единицы' : NUM(n) + ' ' + ONE(n));
const ART = (n) => plural(n, 'артефакт', 'артефакта', 'артефактов');
const ABIL = (n) => plural(n, 'способность', 'способности', 'способностей');

function opText(op) {
  const w = op.who || 'self';
  const n = op.n;
  switch (op.t) {
    case 'dmg':
      if (w === 'others') return `наносит по ${NUM(n)} урона всем противникам` + (op.leech ? ', восстанавливает здоровье на нанесённый урон' : '');
      if (w === 'othersNotTarget') return `наносит по ${NUM(n)} урона всем противникам, кроме цели` + (op.leech ? ', восстанавливает здоровье на нанесённый урон' : '');
      if (w === 'neighbors') return `наносит по ${NUM(n)} урона обоим соседям` + (op.leech ? ', восстанавливает здоровье на нанесённый урон' : '');
      if (w === 'self') return `наносит ${NUM(n)} урона себе`;
      return `наносит ${n === 1 ? 'один урон' : NUM(n) + ' урона'} выбранной цели` + (op.leech ? ', восстанавливает здоровье на нанесённый урон' : '');
    case 'dmgMissing':
      return `наносит ${NUM(op.base)} урона цели плюс ${NUM(1)} за каждые ${NUM(op.per)} недостающие единицы здоровья`;
    case 'dmgMissingMental':
      return `наносит урон, равный недостающей менталке плюс ${NUM(op.bonus)}, но не больше ${NUM(op.max)}`;
    case 'dmgDiff':
      return `наносит урон, равный разнице в здоровье, не больше ${NUM(op.max)}`;
    case 'dmgIfArtifacts':
      return `наносит ${NUM(n)} урона, если у цели ${NUM(op.need)} артефакта и больше`;
    case 'shieldBreaker':
      return `наносит ${NUM(op.through)} урона сквозь щит и ${NUM(op.toShield)} урона по щиту. Если у цели нет щита наносит ей ${NUM(op.plain)} урона`;
    case 'heal':
      if (w === 'others') return `восстанавливает по ${NUM(n)} здоровья всем противникам`;
      if (w === 'self') {
        if (op.lowHp !== undefined) return `восстанавливает ${NUM(n)} ${ONE(n)} здоровья, а при ${NUM(op.lowHp)} и меньше — ${NUM(op.lowN)} ${ONE(op.lowN)}`;
        return `восстанавливает ${ACC(n)} здоровья`;
      }
      return `восстанавливает ${ACC(n)} здоровья выбранному игроку`;
    case 'noAttackAt':
      return 'цель не может обычной атакой бить вас до конца своего следующего хода';
    case 'noAbilityAt':
      return 'цель не может применять способности, выбравшие вас целью, до конца своего следующего хода';
    case 'mirrorRestrict':
      return 'вы не сможете атаковать цель обычной атакой на следующем своём ходу';
    case 'scanMark':
      return 'накладывает скан: до конца вашего следующего хода аое-урон даёт дополнительное действие, которое можно потратить только на отсканированную цель';
    case 'drainHp':
      return `забирает ${ACC(n)} здоровья у цели и восстанавливает столько же себе`;
    case 'stealEnergy':
      return `крадёт у цели до ${ACC(n)} энергии`;
    case 'stealMental':
      return `крадёт у цели до ${ACC(n)} менталки`;
    case 'shield':
      if (op.retal) {
        return 'даёт ' + NUM(n) + ' щита; пока щит держится, направленная атака по вам наносит атакующему ' + NUM(op.retal) + ' урона (аое-урон не действует)';
      }
      if (op.lessIfFewArtifacts !== undefined) {
        const need = op.richAt || 1;
        return `даёт ${NUM(n)} щита, если в руке ${NUM(need)} ${ART(need)} или больше, иначе ${NUM(op.lessIfFewArtifacts)}`;
      }
      if (op.lessIfNoArtifact !== undefined) {
        return `даёт ${NUM(n)} щита, если в руке есть артефакт, иначе ${NUM(op.lessIfNoArtifact)}`;
      }
      return `даёт ${NUM(n)} щита`;
    case 'shieldDown':
      return `снимает у цели ${NUM(n)} щита`;
    case 'energy':
      if (n >= 0) return `восстанавливает ${ACC(n)} энергии`;
      return `отнимает ${ACC(-n)} энергии`;
    case 'mental':
      if (n === -99) return 'обнуляет менталку цели';
      if (n >= 0) return `восстанавливает ${ACC(n)} менталки`;
      return `отнимает ${ACC(-n)} менталки`;
    case 'skip':
      return 'цель пропускает свой следующий ход';
    case 'dot':
      return `вешает ${NUM(n)} отложенного урона до конца хода цели`;
    case 'noAttack':
      return 'цель не может атаковать';
    case 'noAbilities':
      return 'цель не может применять способности';
    case 'noArtifacts':
      return 'цель не может применять артефакты';
    case 'noTakeArtifacts':
      return 'цель не может брать артефакты из колоды';
    case 'stealArtifact':
      if (w === 'others') return `крадёт по ${NUM(n || 1)} случайному артефакту у каждого игрока`;
      return `крадёт ${NUM(n || 1)} ${ART(n || 1)}`;
    case 'stealAbility':
      return `крадёт ${NUM(n || 1)} ${ABIL(n || 1)}`;
    case 'discardAbility':
      return `цель сбрасывает ${NUM(n || 1)} ${ABIL(n || 1)}`;
    case 'discardArtifact':
      return w === 'self' ? `сбрасывает ${NUM(n || 1)} ${ART(n || 1)}` : `цель сбрасывает ${NUM(n || 1)} ${ART(n || 1)}`;
    case 'discardHalfArtifacts':
      return 'цель сбрасывает половину артефактов с округлением вверх';
    case 'discardAllArtifacts':
      return 'цель сбрасывает все артефакты';
    case 'discardOrDamage':
      return `цель сбрасывает способность и артефакт, а если их нет — наносит ${NUM(n)} урона`;
    case 'drawArtifact':
      return `берёт ${NUM(n)} ${ART(n)} с верхушки колоды`;
    case 'drawAbility':
      return `берёт ${NUM(n)} ${ABIL(n)} из своего пула`;
    case 'returnAbility':
      return `возвращает ${NUM(n)} ${ABIL(n)} из старого сброса в руку`;
    case 'extraAction':
      return `даёт ${NUM(op.n || 1)} дополнительное действие`;
    case 'buff':
      return `прибавляет ${ACC(n)} к урону следующей атаки`;
    case 'weaken':
      return `цель бьёт слабее на ${ACC(n)}`;
    case 'dmgNoEnergy':
      return `наносит ${NUM(n)} урона выбранной цели, а если у цели 0 энергии — ${NUM(op.zeroN || n)} урона`;
    case 'mutate':
      if (w === 'self') return 'накладывает мутацию на себя: наносит и получает на 2 меньше до конца круга';
      return 'накладывает мутацию: цель наносит и получает на 2 меньше до конца круга';
    case 'smoke':
      return 'до следующего хода его нельзя достать обычной атакой и способностями, артефакты по нему работают';
    case 'reflectLast':
      return 'возвращает здоровье на последний полученный урон и направляет его в выбранную цель, кроме автора урона';
    case 'undoLastReturn':
      return 'отменяет последний полученный урон и возвращает его автору';
    case 'dmgReduce':
      return `снижает получаемый урон на ${ACC(n)} на ${NUM(op.turns || 1)} хода`;
    case 'taunt':
      return `цель обязана ударить вас обычной атакой, её урон снижен на 1 до конца её хода; во время удара вы наносите ей ${NUM(n)} урона`;
    case 'puppet':
      return `выбранный игрок бьёт другого на ${NUM(op.bonus || 0)} больше`;
    case 'forceAttack':
    case 'attackNeighbor':
      return 'цель обязана атаковать соседа';
    case 'purge':
      return 'снимает негативные эффекты и пропуски';
    case 'negate':
      return 'отменяет входящий урон';
    case 'mark':
      return `метка: ударивший цель восстанавливает ${NUM(op.heal)} здоровья`;
    case 'tax':
      return 'цель платит на единицу больше за карты';
    case 'forbidBig':
      return `запрещает способности от ${NUM(op.abilityMin)} энергии и артефакты от ${NUM(op.artifactMin)} менталки`;
    case 'forbidExpensive':
      return `запрещает карты от ${NUM(n)} и дороже`;
    case 'blockNext':
      return 'блокирует следующий удар целиком';
    case 'look':
      return 'показывает руку цели';
    case 'lookDeck':
      return 'смотрит верхние карты колоды артефактов';
    case 'giveArtifact':
      return 'отдаёт свой артефакт';
    case 'gainMaxHp':
      return `повышает здоровье и его максимум на ${ACC(n)}`;
    default:
      return '';
  }
}

export function describe(ability) {
  const defs = ability.modes ? ability.modes : [ability];
  if (ability.reaction) {
    const base = String(ability.detail || ability.desc || '').replace(/^\s*реакция\s*:\s*/i, '');
    return 'реакция: ' + base;
  }
  if (ability.id === 'shantazh') {
    return String(ability.detail || ability.desc || '');
  }
  if (ability.modes) {
    const parts = defs.map((m) => (m.ops || []).map(opText).filter(Boolean).join(', '));
    return 'на выбор: ' + parts.join('; либо ');
  }
  const body = (ability.ops || []).map(opText).filter(Boolean).join(', ');
  const req = ability.requireArtifacts ? '; нужно минимум ' + ability.requireArtifacts + ' артефакта в руке' : '';
  return (body || ability.desc || '') + req;
}
