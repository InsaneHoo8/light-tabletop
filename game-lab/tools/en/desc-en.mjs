/* Английские описания способностей и артефактов, собранные из их операций. */

const NUM = (n) => String(n);

function whoText(who) {
  if (who === 'others') return 'all opponents';
  if (who === 'othersNotTarget') return 'all opponents except the target';
  if (who === 'neighbors') return 'both neighbours';
  if (who === 'self') return 'yourself';
  return 'the chosen target';
}

function plural(n, one, few, many) {
  const a = Math.abs(n) % 100;
  const b = Math.abs(n) % 10;
  if (a > 10 && a < 20) return many;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return few;
  return many;
}

const ART = (n) => plural(n, 'artifact', 'artifacts', 'artifacts');
const ABIL = (n) => plural(n, 'ability', 'abilities', 'abilities');

function opsText(ops, actorIsSelf) {
  return (ops || []).map(opText).filter(Boolean).join(', ');
}

function opText(op) {
  const w = op.who || 'self';
  const n = op.n;

  switch (op.t) {
    case 'dmgNoEnergy':
      if (w === 'target') return `deals ${NUM(n)} damage to the target, or ${NUM(op.zeroN || n)} if it has no energy`;
      return '';

    case 'dmg':
      if (w === 'others') return `deals ${NUM(n)} damage to all opponents` + (op.leech ? ', restores health equal to the damage dealt' : '');
      if (w === 'othersNotTarget') return `deals ${NUM(n)} damage to all opponents except the target` + (op.leech ? ', restores health equal to the damage dealt' : '');
      if (w === 'neighbors') return `deals ${NUM(n)} damage to both neighbours` + (op.leech ? ', restores health equal to the damage dealt' : '');
      if (w === 'self') return `deals ${NUM(n)} damage to itself`;
      return `deals ${NUM(n)} damage to the chosen target` + (op.leech ? ', restores health equal to the damage dealt' : '');

    case 'dmgMissing':
      return `deals ${NUM(op.base)} damage plus one for every ${NUM(op.per)} health it is missing`;

    case 'dmgMissingMental':
      return `deals damage equal to the target's missing mental, plus ${NUM(op.bonus)}, up to ${NUM(op.max)}`;

    case 'dmgDiff':
      return `deals damage equal to the health difference, up to ${NUM(op.max)}`;

    case 'dmgIfArtifacts':
      return `deals ${NUM(n)} damage if the target holds ${NUM(op.need)} artifacts or more`;

    case 'shieldBreaker':
      return `deals ${NUM(op.through)} damage through the shield and ${NUM(op.toShield)} damage to the shield. If the target has no shield, deals ${NUM(op.plain)} damage to it`;

    case 'heal':
      if (w === 'others') return `restores ${NUM(n)} health to all opponents`;
      if (w === 'self') {
        if (op.lowHp !== undefined) {
          return `restores ${NUM(n)} health, and ${NUM(op.lowN)} at ${NUM(op.lowHp)} health or less`;
        }
        return `restores ${NUM(n)} health`;
      }
      return `restores ${NUM(n)} health to the chosen player`;

    case 'noAttackAt':
      return 'the target cannot attack you with a normal attack until the end of its next turn';
    case 'noAbilityAt':
      return 'the target cannot use abilities that target you until the end of its next turn';
    case 'mirrorRestrict':
      return 'you cannot attack the target with a normal attack on your next turn';
    case 'scanMark':
      return 'marks the target: until the end of your next turn, area damage grants an extra action that can only be spent on the scanned target';
    case 'drainHp':
      return `drains ${NUM(n)} health from the target and restores the same amount to itself`;
    case 'stealEnergy':
      return `steals up to ${NUM(n)} energy from the target`;
    case 'stealMental':
      return `steals up to ${NUM(n)} mental from the target`;

    case 'shield':
      if (op.retal) {
        return 'gives ' + NUM(n) + ' shield; while it holds, a directed attack against you deals ' + NUM(op.retal) + ' damage to the attacker (area damage does not trigger it)';
      }
      if (op.lessIfFewArtifacts !== undefined) {
        const need = op.richAt || 1;
        return `gives ${NUM(n)} shield if holding ${NUM(need)} ${ART(need)} or more, otherwise ${NUM(op.lessIfFewArtifacts)}`;
      }
      if (op.lessIfNoArtifact !== undefined) {
        return `gives ${NUM(n)} shield if holding an artifact, otherwise ${NUM(op.lessIfNoArtifact)}`;
      }
      return `gives ${NUM(n)} shield`;

    case 'shieldDown':
      return `removes ${NUM(n)} shield from the target`;

    case 'energy':
      if (n >= 0) return `restores ${NUM(n)} energy`;
      return `removes ${NUM(-n)} energy`;

    case 'mental':
      if (n === -99) return 'sets the target mental to zero';
      if (n >= 0) return `restores ${NUM(n)} mental`;
      return `removes ${NUM(-n)} mental`;

    case 'skip':
      return 'the target skips its next turn';

    case 'dot':
      return `applies ${NUM(n)} delayed damage until the end of the target's turn`;

    case 'noAttack':
      return 'the target cannot attack';

    case 'noAbilities':
      return 'the target cannot use abilities';

    case 'noTakeArtifacts':
      return 'the target cannot take artifacts from the deck';

    case 'noArtifacts':
      return 'the target cannot use artifacts';

    case 'stealArtifact':
      if (w === 'others') return `steals ${NUM(n || 1)} ${ART(n || 1)} from each opponent`;
      return `steals ${NUM(n || 1)} ${ART(n || 1)}`;

    case 'stealAbility':
      if (w === 'others') return `steals ${NUM(n || 1)} ${ABIL(n || 1)} from each opponent`;
      return `steals ${NUM(n || 1)} ${ABIL(n || 1)}`;

    case 'discardAbility':
      return `the target discards ${NUM(n || 1)} ${ABIL(n || 1)}`;

    case 'discardArtifact':
      return w === 'self'
        ? `discards ${NUM(n || 1)} ${ART(n || 1)}`
        : `the target discards ${NUM(n || 1)} ${ART(n || 1)}`;

    case 'discardHalfArtifacts':
      return 'the target discards half of its artifacts, rounded up';

    case 'discardAllArtifacts':
      return 'the target discards all artifacts';

    case 'discardOrDamage':
      return `the target discards an ability and an artifact, or takes ${NUM(n)} damage if it has none`;

    case 'drawArtifact':
      return `draws ${NUM(n)} ${ART(n)} from the top of the deck`;

    case 'drawAbility':
      return `draws ${NUM(n)} ${ABIL(n)} from its pool`;

    case 'returnAbility':
      return `returns ${NUM(n)} ${ABIL(n)} from the old discard pile`;

    case 'extraAction':
      return `grants ${NUM(op.n || 1)} extra action`;

    case 'buff':
      return `adds ${NUM(n)} to the damage of its next attack`;

    case 'weaken':
      return `the target hits ${NUM(n)} weaker`;

    case 'dmgReduce':
      return `reduces incoming damage by ${NUM(n)} for ${NUM(op.turns || 1)} turn`;

    case 'taunt':
      return `the target must hit you with a normal attack, its damage is reduced by 1 until the end of its turn; during that attack you deal it ${NUM(n)} damage`;

    case 'puppet':
      return `the chosen player hits another one for ${NUM(op.bonus || 0)} more`;

    case 'forceAttack':
      return 'the target must attack a neighbour';

    case 'attackNeighbor':
      return 'the target must attack a neighbour, but not you';

    case 'purge':
      return 'clears negative effects and skips';

    case 'negate':
      return 'cancels incoming damage';

    case 'mark':
      return `mark: whoever hits the target restores ${NUM(op.heal)} health`;

    case 'tax':
      return 'the target pays one more for its cards';

    case 'forbidBig':
      return `forbids abilities from ${NUM(op.abilityMin)} energy and artifacts from ${NUM(op.artifactMin)} mental`;

    case 'forbidExpensive':
      return `forbids cards costing ${NUM(n)} and more`;

    case 'blockNext':
      return 'blocks the next hit completely';

    case 'look':
      return "reveals the target's hand";

    case 'chooseFromDeck':
      var takeEn = op.take || 1;
      return `looks at the top ${NUM(op.n || 3)} cards of the artifact deck and takes ${NUM(takeEn)}, the rest stay in the deck`;

    case 'lookDeck':
      return 'looks at the top of the artifact deck';

    case 'giveArtifact':
      return 'gives away its own artifact';

    case 'gainMaxHp':
      return `raises health and its maximum by ${NUM(n)}`;

    case 'magBuff':
      return `adds ${NUM(n)} to the damage of its next attack`;

    case 'massControl':
      return 'all other players must attack the chosen target';

    case 'shieldAll':
      return `gives ${NUM(n)} shield`;

    default:
      return '';
  }
}

export function describe(ability, dict) {
  const reactionDescs = (dict && dict.reactionDescs) || {};

  if (ability.reaction) {
    const known = reactionDescs[ability.id];
    if (known) return 'reaction: ' + known;
    return 'reaction';
  }

  if (ability.id === 'shantazh') {
    return 'the target chooses: give Mirai up to 4 mental and 1 artifact — Mirai deals 2 damage — or take 6 damage; giving is possible only if the target has at least 1 mental and 1 artifact';
  }

  if (ability.modes) {
    const parts = ability.modes.map((m) => opsText(m.ops));
    return 'choose one: ' + parts.join('; or ');
  }

  const body = opsText(ability.ops);
  const req = ability.requireArtifacts ? '; requires at least ' + ability.requireArtifacts + (ability.requireArtifacts === 1 ? ' artifact' : ' artifacts') + ' in hand' : '';
  return body + req;
}

export function describeArtifact(artifact) {
  return opsText(artifact.ops);
}
