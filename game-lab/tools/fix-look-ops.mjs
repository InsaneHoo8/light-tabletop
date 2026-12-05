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

/* 1. развести операции, которые раньше проваливались в чужое поведение */
rep(`      case 'redirect':
      case 'reduceIncoming':
      case 'retaliate':
      case 'look':
      case 'lookDeck':
      case 'gainMaxHp':
      case 'mirrorRestrict':
        actor.restrictTarget = targets[0];
        actor.restrictArmed = false;
        events.push(actor.name + ' на следующем ходу не сможет бить ' + s.players[targets[0]].acc + '.');
        break;`,
  `      case 'look': {
        for (var lo = 0; lo < targets.length; lo++) {
          var lt = s.players[targets[lo]];
          var artNames = lt.hand.map(function (id) { return artifactById(id).name; });
          var abNames = lt.abilities.map(function (a) { return a.name; });
          events.push(actor.name + ' смотрит карты ' + lt.name + '. Артефакты: ' +
            (artNames.length ? artNames.join(', ') : 'нет') + '. Способности: ' +
            (abNames.length ? abNames.join(', ') : 'нет') + '.');
        }
        break;
      }

      case 'lookDeck': {
        var top = s.deck.slice(0, 3).map(function (id) { return artifactById(id).name; });
        events.push(actor.name + ' смотрит верх колоды: ' + (top.length ? top.join(', ') : 'колода пуста') + '.');
        break;
      }

      case 'gainMaxHp': {
        var gain = op.n || 0;
        actor.maxHp += gain;
        actor.hp += gain;
        events.push(actor.name + ' прибавляет здоровья и максимум на ' + gain + ', теперь ' + actor.hp + ' из ' + actor.maxHp + '.');
        break;
      }

      case 'mirrorRestrict':
        if (targets.length) {
          actor.restrictTarget = targets[0];
          actor.restrictArmed = false;
          events.push(actor.name + ' на следующем ходу не сможет бить ' + s.players[targets[0]].acc + '.');
        }
        break;

      case 'redirect':
      case 'reduceIncoming':
      case 'retaliate':
        break;`,
  'look, lookDeck, gainMaxHp разделены');

/* 2. в сообщении о доборе карт — их названия */
rep(`      case 'drawArtifact':
        for (var dar = 0; dar < op.n; dar++) {
          if (actor.hand.length >= actor.artifactLimit) break;
          if (!s.deck.length) reshuffleDeck(s, events);
          if (!s.deck.length) break;
          actor.hand.push(s.deck.shift());
        }
        events.push(actor.name + ' берёт ' + op.n + ' артефакт(ов) из колоды.');`,
  `      case 'drawArtifact': {
        var drawnNames = [];
        for (var dar = 0; dar < (op.n || 1); dar++) {
          if (actor.hand.length >= actor.artifactLimit) break;
          if (!s.deck.length) reshuffleDeck(s, events);
          if (!s.deck.length) break;
          var drawnId = s.deck.shift();
          actor.hand.push(drawnId);
          drawnNames.push(artifactById(drawnId).name);
        }
        events.push(actor.name + (drawnNames.length
          ? ' берёт из колоды: ' + drawnNames.join(', ') + '.'
          : ' не может взять артефакт: рука полна или колода пуста.'));
        break;
      }`,
  'добор с названиями');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
