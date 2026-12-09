import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const oldBlock = `      { id: 'shantazh', name: 'Корпоративный шантаж', cost: 4, target: true, desc: 'цель либо отдаёт три менталки, артефакт и получает два урона, либо получает шесть урона', modes: [
        { label: 'цель отдаёт ресурсы', cost: 4, target: true, ops: [{ t: 'mental', who: 'target', n: -3 }, { t: 'stealArtifact', who: 'target', n: 1 }, { t: 'dmg', who: 'target', n: 2 }] },
        { label: 'цель получает шесть урона', cost: 4, target: true, ops: [{ t: 'dmg', who: 'target', n: 6 }] }
      ] }`;

const newBlock = `      { id: 'shantazh', name: 'Корпоративный шантаж', cost: 4, target: true, byTarget: true, desc: 'цель выбирает: отдать три менталки, артефакт и получить два урона — или получить шесть урона', modes: [
        { label: 'цель отдаёт ресурсы', cost: 4, target: true, ops: [{ t: 'mental', who: 'target', n: -3 }, { t: 'stealArtifact', who: 'target', n: 1 }, { t: 'dmg', who: 'target', n: 2 }] },
        { label: 'цель получает шесть урона', cost: 4, target: true, ops: [{ t: 'dmg', who: 'target', n: 6 }] }
      ] }`;

if (!s.includes(oldBlock)) throw new Error('не найден блок шантажа');
s = s.replace(oldBlock, newBlock);
fs.writeFileSync(p, s, 'utf8');
console.log('карта: у шантажа появился флаг byTarget и новое описание');
