import fs from 'node:fs';

/* 1. Движок и карты */
let e = fs.readFileSync('game-lab/arena/engine.js', 'utf8').replace(/\r\n/g, '\n');
let fixed = 0;

/* 2. Применяем патч движка вручную (запускаем предыдущий скрипт) */

/* 3. Интерфейс: реакции с ручным режимом */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

const old = `    if (ab.reaction) {
      say('Это реакция: она срабатывает сама, в чужой ход. Применять вручную не нужно.');
      renderActions();
      return;
    }`;

const neu = `    if (ab.reaction && !ab.manual) {
      say('Это реакция: она срабатывает сама, в чужой ход. Применять вручную не нужно.');
      renderActions();
      return;
    }`;

if (!a.includes(old)) throw new Error('не найден блок реакции в интерфейсе');
a = a.replace(old, neu);

/* Для Пьяной траектории вручную нельзя выбрать автора последнего урона */
const oldTargets = `    if (needsTargetCard(ab)) {
      var targets = E.playerTargets(state, p).filter(function (t) {
        return p.noTargetIdx === null || p.noTargetIdx === undefined || t.index !== p.noTargetIdx;
      }).map(function (t) {`;

const newTargets = `    if (needsTargetCard(ab)) {
      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx) return false;
        if (ab.reflectLast && p.lastAttacker !== null && p.lastAttacker !== undefined && t.index === p.lastAttacker) return false;
        return true;
      }).map(function (t) {`;

if (!a.includes(oldTargets)) throw new Error('не найден блок целей способности в интерфейсе');
a = a.replace(oldTargets, newTargets);

fs.writeFileSync(ap, a, 'utf8');
console.log('интерфейс: ручные реакции и фильтр цели');
