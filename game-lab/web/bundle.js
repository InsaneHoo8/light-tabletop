/* Собрано из game-lab/arena. Не править руками: пересобирается командой node game-lab/web/build.mjs */
(function () {
  var defined = {};
  var cache = {};
  function define(name, factory) { defined[name] = factory; }
  function require(name) {
    name = name.replace(/^\.\//, "");
    if (cache[name]) return cache[name].exports;
    if (!defined[name]) throw new Error("Нет модуля " + name);
    var module = { exports: {} };
    cache[name] = module;
    defined[name](module, module.exports);
    return module.exports;
  }

  /* ---------- cards.js ---------- */
  define("cards.js", function (module, exports) {
/* Данные игры по актуальным документам. Числа — единицы, как в документах.
   Способность: cost, target (нужна цель), reaction (реакция вне очереди),
   ops — список эффектов, modes — варианты выбора. */

var WORLDS = {
  fantasy: 'Королевства Раскола',
  cyber: 'Неонхейм',
  space: 'Звёздный Консорциум',
  earth404: 'Земля 404'
};

var CHARACTERS = [
  /* ---------------- Киберпанк ---------------- */
  {
    id: 'mirai', name: 'Мирай', full: 'Корпорат-манипулятор Мирай', gen: 'Мирай', acc: 'Мирай', dat: 'Мирай',
    world: 'cyber', hp: 25, dmg: 2, mental: 5, mana: 5, handLimit: 4, artifactLimit: 999, passive: 'Раз за ход меняется одним артефактом с любым игроком, не тратя действие.', shieldCap: 5,
    text: 'Мирай — топ-менеджер совета директоров корпорации НеонТек, привыкшая превращать войну в прибыльный бизнес. Для неё поле боя — всего лишь открытый рынок с агрессивными конкурентами, которых проще обанкротить или натравить друг на друга, чем убивать лично.',
    abilities: [
      { id: 'podkup', name: 'Подкуп', cost: 2, target: true, freeAction: true, desc: 'не расходует действие; выбранная цель не может атаковать Мирай ни обычной атакой, ни способностями до своего следующего хода', ops: [{ t: 'noAttack', who: 'target' }, { t: 'noAbilities', who: 'target' }] },
      { id: 'kontrakt', name: 'Контракт на устранение', cost: 2, target: true, desc: 'метка на цели до конца вашего следующего хода: любой, кто нанесёт ей урон, восстановит три здоровья', ops: [{ t: 'mark', who: 'target', heal: 3 }] },
      { id: 'audit', name: 'Системный аудит', cost: 1, target: true, desc: 'метка на цели до конца вашего следующего хода: получаемый от Мирай урон увеличен на 2, любым источником', ops: [{ t: 'auditMark', who: 'target', n: 2 }] },
      { id: 'pogloshchenie', name: 'Поглощение активов', cost: 2, target: true, desc: 'забирает случайный артефакт цели и лечит четыре здоровья', ops: [{ t: 'stealArtifact', who: 'target', n: 1 }, { t: 'heal', who: 'self', n: 4 }] },
      { id: 'parashyut', name: 'Золотой парашют', cost: 2, reaction: true, desc: 'реакция: при получении урона с здоровьем семь и меньше урон отменяется, лечит пять и даёт четыре щита', ops: [{ t: 'negate' }, { t: 'heal', who: 'self', n: 5 }, { t: 'shield', n: 4 }] },
      { id: 'vrazhdebnoe', name: 'Враждебное поглощение', cost: 3, target: true, desc: 'наносит 4 урона цели и крадёт 2 её артефакта', ops: [{ t: 'dmg', who: 'target', n: 4 }, { t: 'stealArtifact', who: 'target', n: 2 }] },
      { id: 'insayd', name: 'Инсайдерская сделка', cost: 1, freeAction: true, chooseDiscard: true, desc: 'не расходует действие; выберите артефакт для сброса и возьмите две способности на выбор из свежего пула, нового и старого сброса', ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'chooseAbility', n: 2 }] },
      { id: 'shantazh', name: 'Корпоративный шантаж', cost: 4, target: true, byTarget: true, desc: 'цель выбирает: отдать Мирай 4 менталки и артефакт — тогда Мирай наносит 2 урона, — или Мирай наносит 6 урона; отдать ресурсы можно, только если у цели есть хотя бы 1 менталка и артефакт', modes: [
      { label: 'цель отдаёт ресурсы', cost: 4, target: true, ops: [{ t: 'stealMental', who: 'target', n: 4 }, { t: 'stealArtifact', who: 'target', n: 1 }, { t: 'dmg', who: 'target', n: 2 }] },
      { label: 'наносит 6 урона', cost: 4, target: true, ops: [{ t: 'dmg', who: 'target', n: 6 }] }
      ] }
    ]
  },
  {
    id: 'hrom', name: 'Хром', full: 'Киборг-наёмник Хром', gen: 'Хрома', acc: 'Хрома', dat: 'Хрому',
    world: 'cyber', hp: 26, dmg: 2, mental: 4, mana: 4, handLimit: 4, artifactLimit: 999, passive: 'Пока у него есть хотя бы одна единица щита, способности и артефакты стоят на одну единицу меньше.', shieldCap: 5,
    text: 'Он заменил плоть на металл, сердце на насос, а боль — на протокол. Когда корпорации перестали платить, Хром стал наёмником без хозяина, живой машиной войны.',
    abilities: [
      { id: 'overdrive', name: 'Овердрайв', cost: 1, desc: 'на следующем ходу добавляет 2 единицы к урону обычной атаки и своих способностей; на артефакты, кроме киберпанка, не действует', ops: [{ t: 'buff', n: 2 }] },
      { id: 'samovosstanovlenie', name: 'Система самовосстановления', cost: 1, desc: 'восстанавливает четыре здоровья', ops: [{ t: 'heal', who: 'self', n: 4 }] },
      { id: 'titan', name: 'Титановое покрытие', cost: 2, desc: 'пять единиц щита', ops: [{ t: 'shield', n: 5, forever: true }] },
      { id: 'zalp', name: 'Залп микрометчиков', cost: 2, desc: 'наносит 3 урона всем противникам', ops: [{ t: 'dmg', who: 'others', n: 3 }] },
      { id: 'shoker', name: 'Встроенный шокер', cost: 2, target: true, desc: 'наносит 3 урона цели и отнимает 2 энергии; если у цели 0 энергии — наносит 4 урона', ops: [{ t: 'dmgNoEnergy', who: 'target', n: 3, zeroN: 4 }, { t: 'energy', who: 'target', n: -2 }] },
      { id: 'stena', name: 'Защитный протокол «Стена»', cost: 2, freeAction: true, desc: 'не расходует действие; получаемый урон снижен на 3 до следующего хода Хрома', ops: [{ t: 'dmgReduce', n: 3 }] },
      { id: 'hladagent', name: 'Выброс хладагента', cost: 1, desc: 'снимает пропуск хода и наносит по 2 урона обоим соседям', ops: [{ t: 'purge' }, { t: 'dmg', who: 'neighbors', n: 2 }] },
      { id: 'sudnyi', name: 'Выстрел из пушки судного дня', cost: 3, target: true, desc: 'наносит 5 урона цели, игнорируя щиты', ops: [{ t: 'dmg', who: 'target', n: 5, pierce: true }] }
    ]
  },
  {
    id: 'glyuk', name: 'Глюк', full: 'Нетраннер Глюк', gen: 'Глюка', acc: 'Глюка', dat: 'Глюку',
    world: 'cyber', hp: 26, dmg: 2, mental: 5, mana: 6, handLimit: 4, artifactLimit: 999, passive: 'Если рука способностей пуста, возвращает две карты без действия.', shieldCap: 5,
    text: 'Глюк — затворник глубокой сети, давно потерявший связь с физической реальностью и видящий мир через бегущие строки программного кода. Он презирает грубую силу, побеждая оппонентов сбоями систем, перехватом управления и утечками данных.',
    abilities: [
      { id: 'vzlom', name: 'Взлом протокола', cost: 2, target: true, freeAction: true, desc: 'не расходует действие; цель сбрасывает одну способность, у неё минус одна энергия', ops: [{ t: 'discardAbility', who: 'target', n: 1 }, { t: 'energy', who: 'target', n: -1 }] },
      { id: 'faervol', name: 'Фаервол', cost: 2, desc: 'три щита; когда щит разрушают, все игроки теряют по одной энергии', ops: [{ t: 'shield', n: 3, punishAll: 1 }] },
      { id: 'peregruzka', name: 'Перегрузка нейросети', cost: 3, target: true, desc: 'наносит 5 урона цели и отнимает 2 менталки', ops: [{ t: 'dmg', who: 'target', n: 5 }, { t: 'mental', who: 'target', n: -2 }] },
      { id: 'virus', name: 'Вирусная инъекция', cost: 2, target: true, freeAction: true, desc: 'не расходует действие; цель не может применять артефакты и способности до вашего следующего хода', ops: [{ t: 'noArtifacts', who: 'target' }, { t: 'noAbilities', who: 'target' }] },
      { id: 'ddos', name: 'DDOS атака', cost: 3, desc: 'наносит 4 урона всем противникам и отнимает у них по 2 энергии', ops: [{ t: 'dmg', who: 'others', n: 4 }, { t: 'energy', who: 'others', n: -2 }] },
      { id: 'podmena', name: 'Подмена трафика', cost: 1, target: true, freeAction: true, chooseTargetDiscard: true, desc: 'не расходует действие; цель сбрасывает выбранный артефакт', ops: [{ t: 'discardArtifact', who: 'target' }, { t: 'look', who: 'target' }] },
      { id: 'perezagruzka', name: 'Аварийная перезагрузка', cost: 2, desc: 'снимает пропуск хода и все дебаффы, даёт 4 энергии', ops: [{ t: 'purge', all: true }, { t: 'energy', who: 'self', n: 4 }] },
      { id: 'sboi', name: 'Системный сбой', cost: 4, desc: 'наносит 3 урона всем противникам и даёт дополнительное действие', ops: [{ t: 'dmg', who: 'others', n: 3 }, { t: 'extraAction', n: 1 }] }
    ]
  },

  /* ---------------- Земля 404 ---------------- */
  {
    id: 'borya', name: 'Боря', full: 'Алкаш-Волшебник «Боря Заливной»', gen: 'Бори', acc: 'Борю', dat: 'Боре',
    world: 'earth404', hp: 26, dmg: 1, mental: 5, mana: 5, handLimit: 4, artifactLimit: 999, passive: 'Бьёт с руки на одну единицу слабее. Когда не хватает двух энергии, прибавляет единицу к урону обычной атаки. Когда не хватает четырёх — прибавляет ещё одну, но и сам получает на единицу больше урона от любых источников.', shieldCap: 5,
    text: 'Боря Заливной — маг-самоучка из грязных переулков, открывший тайны высшей магии на дне дешевых бутылок. Законы физики и здравого смысла бессильны перед его заплетающимися ногами и взрывоопасным дыханием.',
    abilities: [
      { id: 'peregar', name: 'Огненный перегар', cost: 2, target: true, desc: 'наносит 3 урона цели, а в начале её следующего хода наносит ещё 2 урона', ops: [{ t: 'dmg', who: 'target', n: 3 }, { t: 'dot', who: 'target', n: 2 }] },
      { id: 'barrier', name: 'Хмельной барьер', cost: 2, desc: 'пять щита; пока щит держится, каждый, кто направленно атакует Борю обычной атакой, способностью или артефактом, получает 1 урона; аое-урон не действует', ops: [{ t: 'shield', n: 5, retal: 1 }] },
      { id: 'zakuska', name: 'Закуска', cost: 1, needArtifacts: 2, chooseDiscard: true, chooseDiscardCount: 2, freeAction: true, desc: 'не расходует действие; выберите и сбросьте 2 артефакта: лечит 5 здоровья и 2 менталки', ops: [{ t: 'discardArtifact', who: 'self', n: 2 }, { t: 'heal', who: 'self', n: 5 }, { t: 'mental', who: 'self', n: 2 }] },
      { id: 'pyanaya', name: 'Пьяная траектория', cost: 2, reaction: true, manual: true, target: true, reflectLast: true, freeAction: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает, чей последний урон вернуть, восстанавливает здоровье и щит, потраченные этим уроном (и карту щита, если щит был разрушен), и направляет весь урон в выбранную цель, кроме автора урона', ops: [{ t: 'reflectLast' }] },
      { id: 'tost', name: 'Тост за здравие', cost: 2, target: true, desc: 'четыре здоровья себе и два выбранному игроку', ops: [{ t: 'heal', who: 'self', n: 4 }, { t: 'heal', who: 'target', n: 2 }] },
      { id: 'draka', name: 'Драка со столбом', cost: 2, desc: 'наносит по 5 урона обоим соседям и 2 урона себе', ops: [{ t: 'dmg', who: 'neighbors', n: 5 }, { t: 'dmg', who: 'self', n: 2, pierce: true }] },
      { id: 'sindrom', name: 'Похмельный синдром', cost: 3, target: true, desc: 'наносит 4 урона цели и отнимает 3 менталки', ops: [{ t: 'dmg', who: 'target', n: 4 }, { t: 'mental', who: 'target', n: -3 }] },
      { id: 'vihr', name: 'Запойный вихрь', cost: 4, desc: 'наносит 4 урона всем противникам и даёт 3 энергии себе', ops: [{ t: 'dmg', who: 'others', n: 4 }, { t: 'energy', who: 'self', n: 3 }] }
    ]
  },
  {
    id: 'lyusya', name: 'Люся', full: 'Инфлюенсер Апокалипсиса Люся Бум', gen: 'Люси', acc: 'Люсю', dat: 'Люсе',
    world: 'earth404', hp: 26, dmg: 2, mental: 5, mana: 5, handLimit: 4, artifactLimit: 999, passive: 'Нанеся за одно действие урон по двум и более целям, берёт один артефакт.', shieldCap: 6,
    text: 'Люся Бум — звезда стримов судного дня, бегающая по руинам цивилизации с селфи-палкой и связкой взрывчатки. Ее не пугают монстры и лазерные залпы, ведь главное — удержать онлайн и выпросить донаты у зрителей.',
    abilities: [
      { id: 'strim', name: 'Стрим на миллион', cost: 2, freeAction: true, desc: 'не расходует действие; все противники теряют по 3 энергии и по 2 менталки', ops: [{ t: 'energy', who: 'others', n: -3 }, { t: 'mental', who: 'others', n: -2 }] },
      { id: 'hayp', name: 'Хайповый взрыв', cost: 3, target: true, desc: 'наносит 3 урона цели и запрещает ей обычную атаку на её ходу', ops: [{ t: 'dmg', who: 'target', n: 3 }, { t: 'noAttack', who: 'target' }] },
      { id: 'donat', name: 'Донатный щит', cost: 2, desc: 'шесть щита при 4 артефактах в руке, иначе три', ops: [{ t: 'shield', n: 6, lessIfFewArtifacts: 3, richAt: 4 }] },
      { id: 'klikbeyt', name: 'Кликбейт', cost: 1, target: true, desc: 'выбранный сосед обязан на своём ходу атаковать любого соседа, но не вас', ops: [{ t: 'attackNeighbor', who: 'target' }] },
      { id: 'toksich', name: 'Токсичный коммент', cost: 2, target: true, desc: 'наносит 1 урона, отнимает 1 менталку и 1 энергию у цели', ops: [{ t: 'dmg', who: 'target', n: 1 }, { t: 'mental', who: 'target', n: -1 }, { t: 'energy', who: 'target', n: -1 }] },
      { id: 'raspakovka', name: 'Распаковка на стриме', cost: 1, freeAction: true, requireArtifacts: 1, desc: 'не расходует действие; сбрасывает артефакт и берёт два новых из колоды; нужен артефакт в руке', ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'drawArtifact', n: 2 }] },
      { id: 'ohota', name: 'Охота за лайками', cost: 2, desc: 'наносит 1 урона всем противникам и восстанавливает 1 здоровье за каждую задетую цель', ops: [{ t: 'dmg', who: 'others', n: 1, leechPerTarget: 1 }] },
      { id: 'otmena', name: 'Отмена в прямом эфире', cost: 4, target: true, desc: 'наносит 4 урона, цель теряет всю менталку и сбрасывает половину артефактов', ops: [{ t: 'dmg', who: 'target', n: 4 }, { t: 'mental', who: 'target', n: -99 }, { t: 'discardHalfArtifacts', who: 'target' }] }
    ]
  },
  {
    id: 'grigori', name: 'Григорий', full: 'Президент Сверхгуманности Григорий Великий', gen: 'Григория', acc: 'Григория', dat: 'Григорию',
    world: 'earth404', hp: 27, dmg: 1, mental: 6, mana: 5, handLimit: 4, artifactLimit: 999, passive: 'С тремя артефактами в руке прибавляет единицу к урону обычной атаки, с четырьмя усиливает лечение на единицу.', shieldCap: 5,
    text: 'Григорий Великий — бессменный лидер вымышленного департамента всеобщего блага, решающий любые конфликты наложением пошлин, пакетами санкций и принудительным миром.',
    abilities: [
      { id: 'pomoshch', name: 'Гуманитарная помощь', cost: 1, desc: 'четыре здоровья себе и по 1 всем противникам', ops: [{ t: 'heal', who: 'self', n: 4 }, { t: 'heal', who: 'others', n: 1 }] },
      { id: 'nalog', name: 'Налог на агрессию', cost: 2, desc: 'все до следующего хода бьют слабее на единицу и платят на единицу больше', ops: [{ t: 'taxAll' }] },
      { id: 'mirny', name: 'Мирный договор', cost: 1, target: true, freeAction: true, desc: 'не расходует действие; цель не может атаковать вас на своём ходу, а вы не можете бить её на следующем своём', ops: [{ t: 'noAttack', who: 'target' }, { t: 'mirrorRestrict', who: 'target' }] },
      { id: 'sankcii', name: 'Пакет санкций', cost: 2, target: true, desc: 'наносит 1 урона, цель теряет 2 менталки, 2 энергии, не может применять артефакты и брать их из колоды', ops: [{ t: 'dmg', who: 'target', n: 1 }, { t: 'mental', who: 'target', n: -2 }, { t: 'energy', who: 'target', n: -2 }, { t: 'noArtifacts', who: 'target' }, { t: 'noTakeArtifacts', who: 'target' }] },
      { id: 'byurokrat', name: 'Бюрократический ад', cost: 2, target: true, desc: 'цель сбрасывает способность и артефакт, а если у неё их нет — наносит 5 урона', ops: [{ t: 'discardOrDamage', who: 'target', n: 5 }] },
      { id: 'prinuzhdenie', name: 'Принуждение к миру', cost: 4, target: true, desc: 'пропуск хода; если у цели больше здоровья, наносит до 8 урона — разницу в здоровье', ops: [{ t: 'skip', who: 'target', forceByDamage: true }, { t: 'dmgDiff', who: 'target', max: 8 }] },
      { id: 'raspil', name: 'Распил бюджета', cost: 1, desc: 'сбрасывает артефакт, даёт четыре энергии, две менталки и два здоровья', ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'energy', who: 'self', n: 4 }, { t: 'mental', who: 'self', n: 2 }, { t: 'heal', who: 'self', n: 2 }], chooseDiscard: true },
      { id: 'ukaz', name: 'Запретительный указ', cost: 3, freeAction: true, desc: 'не расходует действие; до вашего следующего хода нельзя играть способности и артефакты стоимостью 2 и выше', ops: [{ t: 'forbidBig', abilityMin: 2, artifactMin: 2 }] }
    ]
  },

  /* ---------------- Фэнтези ---------------- */
  {
    id: 'mag', name: 'Безумный Маг', full: 'Безумный Маг', gen: 'Безумного Мага', acc: 'Безумного Мага', dat: 'Безумному Магу',
    world: 'fantasy', hp: 26, dmg: 1, mental: 5, mana: 8, handLimit: 5, artifactLimit: 999, passive: 'Обмен артефакта даёт и энергию, и способность по обычным правилам.', shieldCap: 5,
    text: 'Безумный Маг — нестабильный гений, который черпает силу из хаоса. Его заклинания разрушительны, мощны и абсолютно непредсказуемы, неся угрозу как его врагам, так и его собственному телу и разуму.',
    abilities: [
      { id: 'vspyshka', name: 'Вспышка Бездны', cost: 2, target: true, desc: 'наносит 5 урона цели и 2 урона себе', ops: [{ t: 'dmg', who: 'target', n: 5 }, { t: 'dmg', who: 'self', n: 2, pierce: true }] },
      { id: 'haos', name: 'Хаотическое заклинание', cost: 2, desc: 'на выбор: наносит 3 урона всем противникам, восстанавливает 5 здоровья себе или даёт 3 энергии себе', modes: [
        { label: 'наносит 3 урона всем противникам', cost: 2, ops: [{ t: 'dmg', who: 'others', n: 3 }] },
        { label: 'пять здоровья себе', cost: 2, ops: [{ t: 'heal', who: 'self', n: 5 }] },
        { label: 'три энергии себе', cost: 0, ops: [{ t: 'energy', who: 'self', n: 3 }] }
      ] },
      { id: 'illyuzii', name: 'Призыв Иллюзий', cost: 1, desc: 'четыре единицы щита', ops: [{ t: 'shield', n: 4 }] },
      { id: 'razryv', name: 'Разрыв реальности', cost: 4, desc: 'наносит 4 урона всем противникам и даёт дополнительное действие', ops: [{ t: 'dmg', who: 'others', n: 4 }, { t: 'extraAction' }] },
      { id: 'mutaciya', name: 'Мутация', cost: 2, freeAction: true, desc: 'не расходует действие; выбранный (или вы сами) наносит и получает на 2 меньше до конца круга', modes: [{ label: 'на себя', cost: 2, ops: [{ t: 'mutate', who: 'self' }] }, { label: 'на цель', cost: 2, target: true, ops: [{ t: 'mutate', who: 'target' }] }] },
      { id: 'proryv', name: 'Научный прорыв', cost: 0, desc: 'три щита, две энергии, две менталки и дополнительное действие', ops: [{ t: 'shield', n: 3 }, { t: 'energy', who: 'self', n: 2 }, { t: 'mental', who: 'self', n: 2 }, { t: 'extraAction', n: 1 }] },
      { id: 'porcha', name: 'Порча', cost: 3, target: true, desc: 'наносит 4 урона цели и сбрасывает 2 её способности', ops: [{ t: 'dmg', who: 'target', n: 4 }, { t: 'discardAbility', who: 'target', n: 2 }] },
      { id: 'singulyarnost', name: 'Перегрузка сингулярности', cost: 4, target: true, desc: 'наносит 7 урона цели, по 2 урона всем противникам, кроме цели, и 2 урона себе', ops: [{ t: 'dmg', who: 'target', n: 7 }, { t: 'dmg', who: 'othersNotTarget', n: 2 }, { t: 'dmg', who: 'self', n: 2, pierce: true }] }
    ]
  },
  {
    id: 'grog', name: 'Грог', full: 'Тролль-берсеркер Грог', gen: 'Грога', acc: 'Грога', dat: 'Грогу',
    world: 'fantasy', hp: 25, dmg: 2, mental: 3, mana: 3, handLimit: 3, artifactLimit: 999, passive: 'При 12 здоровья и меньше получает на 1 больше лечения, при 9 и меньше наносит на 1 больше урона.', shieldCap: 5,
    text: 'Тролль-берсеркер Грог — несокрушимая гора ярости, не признающая сложной магии. Его тяжелая узловатая дубина сокрушает любые доспехи, а толстая шкура затягивает глубокие раны прямо во время боя.',
    abilities: [
      { id: 'regeneraciya', name: 'Троллья регенерация', cost: 2, desc: 'восстанавливает четыре здоровья, а при четырнадцати и меньше — восемь', ops: [{ t: 'heal', who: 'self', n: 4, lowHp: 14, lowN: 8 }] },
      { id: 'krovavaya', name: 'Кровавая ярость', cost: 1, desc: 'наносит 2 урона себе; на следующем ходу любой ваш урон больше на 3', ops: [{ t: 'dmg', who: 'self', n: 2, pierce: true }, { t: 'buff', n: 3, anyTarget: true }] },
      { id: 'okamenenie', name: 'Окаменение кожи', cost: 1, desc: 'пять щита; пока держится, весь урон снижается на один', ops: [{ t: 'shield', n: 5, reduce: 1 }] },
      { id: 'razmashistyi', name: 'Размашистый удар дубиной', cost: 2, desc: 'наносит 4 урона всем противникам', ops: [{ t: 'dmg', who: 'others', n: 4 }] },
      { id: 'rev', name: 'Обидчивый рёв', cost: 2, target: true, desc: 'цель обязана ударить Грога обычной атакой, её урон снижен на 2 до конца её хода; во время этого удара Грог наносит ей 4 урона', ops: [{ t: 'taunt', who: 'target', n: 4 }] },
      { id: 'prevozmoganie', name: 'Превозмогание боли', cost: 1, freeAction: true, desc: 'не расходует действие; снимает пропуск хода и все дебаффы, получаемый урон снижен на 3 до следующего хода', ops: [{ t: 'purge', all: true }, { t: 'dmgReduce', n: 3 }] },
      { id: 'kus', name: 'Голодный кусь', cost: 2, target: true, desc: 'наносит 3 урона, восстанавливает 3 здоровья себе и крадёт артефакт', ops: [{ t: 'dmg', who: 'target', n: 3 }, { t: 'heal', who: 'self', n: 3 }, { t: 'stealArtifact', who: 'target', n: 1 }] },
      { id: 'razh', name: 'Смертельный раж', cost: 3, target: true, desc: 'наносит 3 урона плюс 1 за каждые 4 недостающие единицы здоровья самого Грога', ops: [{ t: 'dmgMissing', who: 'target', base: 3, per: 4 }] }
    ]
  },
  {
    id: 'zhulien', name: 'Жюльен', full: 'Вор-Аристократ «Жюльен»', gen: 'Жюльена', acc: 'Жюльена', dat: 'Жюльену',
    world: 'fantasy', hp: 25, dmg: 3, mental: 5, mana: 5, handLimit: 4, artifactLimit: 999, passive: 'При обычной атаке выбирает: нанести 3 урона или 1 урон и украсть случайный артефакт цели.', shieldCap: 5,
    text: 'Жюльен — циничный дворянин без гроша в кармане, променявший фамильный замок на карманные кражи и дуэли на задворках летающих островов. В бою он делает ставку на скорость, яды, обман и воровство чужих запасов.',
    abilities: [
      { id: 'lovkost', name: 'Ловкость рук', cost: 2, freeAction: true, desc: 'не расходует действие; крадёт по 1 случайному артефакту у каждого игрока', ops: [{ t: 'stealArtifact', who: 'others', n: 1 }] },
      { id: 'ispodtishka', name: 'Удар исподтишка', cost: 3, target: true, desc: 'если у цели есть щит — наносит 3 урона сквозь щит и 2 урона по щиту, иначе наносит 5 урона', ops: [{ t: 'shieldBreaker', who: 'target', through: 3, toShield: 2, plain: 5 }] },
      { id: 'parirovanie', name: 'Парирование рапирой', cost: 1, reaction: true, manual: true, target: true, freeAction: true, undoLastReturn: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и возвращает удар нападающему, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, возвращает ему последний урон целиком, а себе восстанавливает здоровье и щит, потраченные этим уроном (и карту щита, если щит был разрушен)', ops: [{ t: 'undoLastReturn' }] },
      { id: 'dymovaya', name: 'Дымовая шашка', cost: 2, freeAction: true, desc: 'не расходует действие; снимает пропуск хода и запреты; до вашего следующего хода Жюльена нельзя достать обычной атакой и способностями, артефакты по нему работают', ops: [{ t: 'purge', all: true }, { t: 'smoke' }] },
      { id: 'igla', name: 'Отравленная игла', cost: 2, target: true, desc: 'наносит 2 урона сразу, а в конце следующего хода цели наносит ещё 3 урона, если она не вылечится', ops: [{ t: 'dmg', who: 'target', n: 2 }, { t: 'dot', who: 'target', n: 3 }] },
      { id: 'podmena', name: 'Подмена карманов', cost: 1, target: true, requireArtifacts: 1, chooseDiscard: true, freeAction: true, desc: 'не расходует действие; сбрасывает выбранный свой артефакт и крадёт 2 артефакта у выбранной цели', ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'stealArtifact', who: 'target', n: 2 }] },
      { id: 'luk', name: 'Выстрел из лука', cost: 4, target: true, desc: 'наносит 8 урона выбранной цели', ops: [{ t: 'dmg', who: 'target', n: 8 }] },
      { id: 'grabezh', name: 'Благородный грабеж', cost: 3, target: true, desc: 'наносит 3 урона и лечится на нанесённый урон, крадёт до 3 менталки и до 3 энергии — столько, сколько есть у цели', ops: [{ t: 'dmg', who: 'target', n: 3, leech: true }, { t: 'stealMental', who: 'target', n: 3 }, { t: 'stealEnergy', who: 'target', n: 3 }] }
    ]
  },

  /* ---------------- Космос ---------------- */
  {
    id: 'omnis', name: 'Омнис', full: 'Интеллект-сфера Омнис', gen: 'Омниса', acc: 'Омниса', dat: 'Омнису',
    world: 'space', hp: 25, dmg: 1, mental: 6, mana: 6, handLimit: 5, artifactLimit: 999, passive: 'Артефакты чужих миров стоят на одну менталку меньше.', shieldCap: 5,
    text: 'Омнис — автономный боевой суперкомпьютер Звездного Консорциума, помещенный в парящую титановую сферу. Он не ведает эмоций, страха или усталости, а бой воспринимает как математическую задачу с неизбежным решением.',
    abilities: [
      { id: 'scan', name: 'Аналитический скан', cost: 1, target: true, desc: 'тратит действие; цель теряет две менталки; вы видите её артефакты и способности; на цели остаётся скан до конца вашего следующего хода: если в свой ход вы нанесёте аое-урон способностью или артефактом, то получите дополнительное действие, которое можно потратить только на отсканированную цель', ops: [{ t: 'mental', who: 'target', n: -2 }, { t: 'look', who: 'target' }, { t: 'scanMark', who: 'target' }] },
      { id: 'pole', name: 'Силовое поле', cost: 2, desc: 'пять единиц щита', ops: [{ t: 'shield', n: 5 }] },
      { id: 'deinteg', name: 'Дезинтеграция', cost: 4, target: true, desc: 'наносит 6 урона сквозь щит', ops: [{ t: 'dmg', who: 'target', n: 6, pierce: true }] },
      { id: 'peregruzka', name: 'Перегрузка систем', cost: 2, target: true, freeAction: true, desc: 'не расходует действие; цель пропускает свой следующий ход', ops: [{ t: 'skip', who: 'target' }] },
      { id: 'pereliv', name: 'Энергетический перелив', cost: 0, freeAction: true, desc: 'не расходует действие; две менталки в три энергии или две энергии в три менталки', modes: [{ label: 'менталка в энергию', cost: 0, ops: [{ t: 'mental', who: 'self', n: -2 }, { t: 'energy', who: 'self', n: 3 }] }, { label: 'энергия в менталку', cost: 0, ops: [{ t: 'energy', who: 'self', n: -2 }, { t: 'mental', who: 'self', n: 3 }] }] },
      { id: 'fazovyi', name: 'Фазовый сдвиг', cost: 2, reaction: true, manual: true, target: true, cancelLast: true, freeAction: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, и отменяет его последний урон: восстанавливает здоровье и щит, потраченные этим уроном (и карту щита, если щит был разрушен)', ops: [{ t: 'cancelLast' }] },
      { id: 'turel', name: 'Плазменная турель', cost: 3, desc: 'наносит по 5 урона обоим соседям', ops: [{ t: 'dmg', who: 'neighbors', n: 5 }] },
      { id: 'veroyatnosti', name: 'Вычисление вероятностей', cost: 1, freeAction: true, desc: 'не расходует действие; смотрит три верхние карты колоды артефактов и берёт две, третья остаётся в колоде', ops: [{ t: 'chooseFromDeck', n: 3, take: 2 }] }
    ]
  },
  {
    id: 'heil', name: 'Хейл', full: 'Командор дредноута «Варс Хейл»', gen: 'Хейла', acc: 'Хейла', dat: 'Хейлу',
    world: 'space', hp: 27, dmg: 1, mental: 5, mana: 5, handLimit: 4, artifactLimit: 999, passive: 'Складывает до двух карт щита, в сумме до десяти единиц.', shieldCap: 10,
    text: 'Когда звёздные колонии рухнули, Варс Хейл остался один на борту полуработающего дредноута «Клятва». Его корабль теперь — продолжение его воли, его броня — обломки погибших флотов.',
    abilities: [
      { id: 'orbital', name: 'Орбитальный залп', cost: 4, desc: 'наносит 6 урона всем противникам', ops: [{ t: 'dmg', who: 'others', n: 6 }] },
      { id: 'perenapravlenie', name: 'Перенаправление щитов', cost: 2, desc: 'семь единиц щита', ops: [{ t: 'shield', n: 7 }] },
      { id: 'protivooskol', name: 'Противоосколочный протокол', cost: 2, freeAction: true, desc: 'не расходует действие; снижает любой получаемый урон на 4 на 2 хода', ops: [{ t: 'dmgReduce', n: 4, turns: 2 }] },
      { id: 'perehvatchik', name: 'Бортовой перехватчик', cost: 1, target: true, freeAction: true, desc: 'не расходует действие; цель не может атаковать вас обычной атакой на своём следующем ходу', ops: [{ t: 'noAttackAt', who: 'target' }] },
      { id: 'taran', name: 'Энергетический таран', cost: 2, target: true, desc: 'наносит 2 урона сквозь щит и 3 урона по щиту. Если у цели нет щита наносит ей 3 урона', ops: [{ t: 'shieldBreaker', who: 'target', through: 2, toShield: 3, plain: 3 }] },
      { id: 'peregruppirovka', name: 'Тактическая перегруппировка', cost: 1, desc: 'снимает все негативные эффекты, включая пропуск хода, и лечит пять здоровья', ops: [{ t: 'purge' }, { t: 'heal', who: 'self', n: 5 }] },
      { id: 'veer', name: 'Веерный залп турелей', cost: 2, desc: 'наносит по 3 урона обоим соседям', ops: [{ t: 'dmg', who: 'neighbors', n: 3 }] },
      { id: 'reaktor', name: 'Резервный реактор дредноута', cost: 0, freeAction: true, desc: 'не расходует действие; даёт три менталки и три энергии', ops: [{ t: 'mental', who: 'self', n: 3 }, { t: 'energy', who: 'self', n: 3 }] }
    ]
  },
  {
    id: 'etkora', name: 'Эт’Кора', full: 'Ксеноморф-псион Эт’Кора', gen: 'Эт’Коры', acc: 'Эт’Кору', dat: 'Эт’Коре',
    world: 'space', hp: 26, dmg: 1, mental: 5, mana: 8, handLimit: 5, artifactLimit: 999, passive: 'Ворованные способности стоят на одну энергию меньше.', shieldCap: 5,
    text: 'Рожденная в туманностях Арк Риона, она не имеет тела в привычном смысле — ее оболочка постоянно меняет форму, подстраиваясь под окружающую энергию. Эт Кора общается мыслями, проникая в чужой разум.',
    abilities: [
      { id: 'psi', name: 'Психический всплеск', cost: 2, target: true, desc: 'наносит 3 урона менталке цели и 2 урона здоровью, крадёт одну способность', ops: [{ t: 'mental', who: 'target', n: -3 }, { t: 'dmg', who: 'target', n: 2 }, { t: 'stealAbility', who: 'target', n: 1 }] },
      { id: 'boli', name: 'Иллюзия боли', cost: 3, target: true, desc: 'наносит 3 урона и накладывает пропуск хода', ops: [{ t: 'skip', who: 'target', forceByDamage: true }, { t: 'dmg', who: 'target', n: 3 }] },
      { id: 'klinok', name: 'Ментальный клинок', cost: 2, target: true, desc: 'наносит 4 урона сквозь щит', ops: [{ t: 'dmg', who: 'target', n: 4, pierce: true }] },
      { id: 'volna', name: 'Волна ужаса', cost: 4, desc: 'наносит 3 урона всем противникам, отнимает у каждого 1 энергию и 1 менталку и крадёт способность', ops: [{ t: 'dmg', who: 'others', n: 3 }, { t: 'energy', who: 'others', n: -1 }, { t: 'mental', who: 'others', n: -1 }, { t: 'stealAbility', who: 'others', n: 1 }] },
      { id: 'kontrol', name: 'Контроль разума', cost: 3, target: true, desc: 'либо выбранный игрок бьёт того, кого вы укажете, на 2 больше; либо наносит 3 урона и крадёт способность с артефактом', modes: [
        { label: 'цель бьёт любого', cost: 3, target: true, ops: [{ t: 'puppet', who: 'target', bonus: 2 }] },
        { label: 'наносит 3 урона и крадёт способность с артефактом', cost: 3, target: true, ops: [{ t: 'dmg', who: 'target', n: 3 }, { t: 'stealAbility', who: 'target', n: 1 }, { t: 'stealArtifact', who: 'target', n: 1 }] }
      ], choosePuppet: true },
      { id: 'bronya', name: 'Психическая броня', cost: 1, desc: 'четыре единицы щита', ops: [{ t: 'shield', n: 4 }] },
      { id: 'pozhiranie', name: 'Пожирание мысли', cost: 3, target: true, desc: 'наносит 4 урона, восстанавливает 3 здоровья себе и крадёт две способности', ops: [{ t: 'dmg', who: 'target', n: 4 }, { t: 'heal', who: 'self', n: 3 }, { t: 'stealAbility', who: 'target', n: 2 }] },
      { id: 'psihkoz', name: 'Массовый психоз', cost: 4, desc: 'подчиняет всех: каждый по выбору Эт’Коры бьёт обычной атакой на 1 больше или способностью; если на столе остался один противник, он бьёт себя', ops: [{ t: 'massControl' }] }
    ]
  }
];

/* ---------------- Артефакты: 24 карты, по шесть на мир ---------------- */

function art(id, name, world, cost, desc, ops, opts) {
  return Object.assign({ id: id, name: name, world: world, cost: cost, trade: cost, desc: desc, ops: ops }, opts || {});
}

var ARTIFACTS = [
  /* Фэнтези */
  art('klinok', 'Клинок Рассвета', 'fantasy', 2, 'наносит 4 урона цели', [{ t: 'dmg', who: 'target', n: 4 }], { target: true }),
  art('shchit_drevnih', 'Щит Древних', 'fantasy', 2, 'пять единиц щита', [{ t: 'shield', n: 5, forever: true }]),
  art('eliksir', 'Эликсир Бездны', 'fantasy', 2, 'восстанавливает пять здоровья', [{ t: 'heal', who: 'self', n: 5 }]),
  art('berserk', 'Зелье берсерка', 'fantasy', 2, 'на следующем ходу плюс 2 к урону', [{ t: 'buff', n: 2 }]),
  art('svitok', 'Свиток очищения', 'fantasy', 1, 'снимает негативные эффекты, пропуски и запреты', [{ t: 'purge' }]),
  art('altar', 'Жертвенный алтарь', 'fantasy', 3, 'наносит 5 урона вам, даёт 5 энергии и 3 действия', [{ t: 'dmg', who: 'self', n: 5, pierce: true }, { t: 'energy', who: 'self', n: 5 }, { t: 'extraAction', n: 3 }]),

  /* Киберпанк */
  art('roy', 'Рой дронов', 'cyber', 3, 'наносит 3 урона всем противникам', [{ t: 'dmg', who: 'others', n: 3 }]),
  art('energocell', 'Энергоячейка', 'cyber', 1, 'четыре энергии себе, не тратит ход', [{ t: 'energy', who: 'self', n: 4 }], { freeAction: true }),
  art('zamorozka', 'Протокол «Заморозка»', 'cyber', 2, 'не тратит ход; цель пропускает ход', [{ t: 'skip', who: 'target' }], { target: true, freeAction: true }),
  art('glushilka', 'Глушилка связи', 'cyber', 2, 'не тратит ход; цель не может применять способности', [{ t: 'noAbilities', who: 'target' }], { target: true, freeAction: true }),
  art('neyrostim', 'Нейростимулятор', 'cyber', 2, 'даёт +2 действия на ход', [{ t: 'extraAction', n: 2 }], { mentalCost: 2 }),
  art('bekdor', 'Бэкдор', 'cyber', 2, 'возвращает до двух способностей из сброса в руку, но не выше лимита руки; не тратит ход', [{ t: 'returnAbility', n: 2 }], { freeAction: true }),

  /* Космос */
  art('railgun', 'Рельсотрон', 'space', 2, 'наносит 4 урона сквозь щит', [{ t: 'dmg', who: 'target', n: 4, pierce: true }], { target: true }),
  art('life', 'Система жизнеобеспечения', 'space', 2, 'три здоровья и две энергии', [{ t: 'heal', who: 'self', n: 3 }, { t: 'energy', who: 'self', n: 2 }]),
  art('emp', 'Импульс ЭМИ', 'space', 2, 'не тратит ход; все противники теряют по 2 энергии', [{ t: 'energy', who: 'others', n: -2 }], { freeAction: true }),
  art('gravitaciya', 'Гравитационная ловушка', 'space', 3, 'наносит по 2 урона соседям; до своего хода они не могут наносить вам урон ни атакой, ни картами', [{ t: 'dmg', who: 'neighbors', n: 2 }, { t: 'noAttackNeighbors' }]),
  art('foton', 'Фотонный барьер', 'space', 1, 'не тратит ход; блокирует весь следующий получаемый урон до вашего следующего хода', [{ t: 'blockNext' }], { freeAction: true }),
  art('skaner', 'Орбитальный сканер', 'space', 1, 'не тратит ход; смотрит три верхние карты колоды артефактов и берёт одну, остальные остаются в колоде', [{ t: 'chooseFromDeck', n: 3, take: 1 }], { freeAction: true }),

  /* Земля 404 */
  art('uvolnenie', 'Увольнение', 'earth404', 3, 'наносит 3 урона и отнимает 3 энергии', [{ t: 'dmg', who: 'target', n: 3 }, { t: 'energy', who: 'target', n: -3 }], { target: true }),
  art('autsors', 'Аутсорсинг здоровья', 'earth404', 2, 'восстанавливает пять здоровья', [{ t: 'heal', who: 'self', n: 5 }]),
  art('sozvon', 'Бесконечный созвон', 'earth404', 2, 'не тратит ход; пропуск хода и минус две энергии', [{ t: 'skip', who: 'target' }, { t: 'energy', who: 'target', n: -2 }], { target: true, freeAction: true }),
  art('dedlayn', 'Горящий дедлайн', 'earth404', 2, 'наносит 3 урона, а если у цели 4 артефакта и больше — наносит 5 урона', [{ t: 'dmgBonusArtifacts', who: 'target', base: 3, bonus: 2, need: 4 }], { target: true }),
  art('espresso', 'Двойной эспрессо', 'earth404', 1, 'три энергии и снимает пропуск, не тратит ход', [{ t: 'energy', who: 'self', n: 3 }, { t: 'purge' }], { freeAction: true }),
  art('otzyv', 'Токсичный отзыв', 'earth404', 1, 'не тратит ход; минус 2 менталки и 2 энергии у цели, а если у неё нет ни того, ни другого — сбрасывает 2 случайных артефакта', [{ t: 'mental', who: 'target', n: -2 }, { t: 'energy', who: 'target', n: -2 }, { t: 'discardIfEmpty', who: 'target', n: 2 }], { target: true, freeAction: true })
];

module.exports = {
  WORLDS: WORLDS,
  CHARACTERS: CHARACTERS,
  ARTIFACTS: ARTIFACTS
};

  });

  /* ---------- game-data.js ---------- */
  define("game-data.js", function (module, exports) {
/* Совместимость: данные игры живут в cards.js, здесь только удобные обёртки. */

var C = require('./cards.js');

var CHARACTERS = C.CHARACTERS.map(function (c) {
  var copy = {};
  for (var k in c) copy[k] = c[k];
  copy.powerWord = 'энергия';
  copy.text = c.text;
  return copy;
});

var ARTIFACTS = C.ARTIFACTS.map(function (a) {
  var copy = {};
  for (var k in a) copy[k] = a[k];
  copy.trade = a.trade || a.cost;
  copy.target = !!a.target;
  return copy;
});

var POOL = [];
for (var i = 0; i < CHARACTERS.length; i++) {
  for (var j = 0; j < CHARACTERS[i].abilities.length; j++) {
    POOL.push(CHARACTERS[i].abilities[j]);
  }
}

function charById(id) {
  for (var i = 0; i < CHARACTERS.length; i++) if (CHARACTERS[i].id === id) return CHARACTERS[i];
  return null;
}

function artifactById(id) {
  for (var i = 0; i < ARTIFACTS.length; i++) if (ARTIFACTS[i].id === id) return ARTIFACTS[i];
  return null;
}

function abilityById(id) {
  for (var i = 0; i < POOL.length; i++) if (POOL[i].id === id) return POOL[i];
  return null;
}

module.exports = {
  WORLDS: C.WORLDS,
  CHARACTERS: CHARACTERS,
  ARTIFACTS: ARTIFACTS,
  POOL: POOL,
  charById: charById,
  artifactById: artifactById,
  abilityById: abilityById
};

  });

  /* ---------- engine.js ---------- */
  define("engine.js", function (module, exports) {
/* Движок «Войны за Сосиску» по актуальным правилам.
   Способности и артефакты описаны операциями (ops), которые исполняет applyOps. */

var D = require('./cards.js');

var MAX_HAND_ARTIFACTS = 99;

/* ---------- случайность ---------- */

function rand(s) {
  s.rngState = (s.rngState + 0x6d2b79f5) | 0;
  var t = s.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function shuffle(s, arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(rand(s) * (i + 1));
    var tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

/* ---------- поиск карт ---------- */

function charById(id) {
  for (var i = 0; i < D.CHARACTERS.length; i++) if (D.CHARACTERS[i].id === id) return D.CHARACTERS[i];
  return null;
}

function artifactById(id) {
  for (var i = 0; i < D.ARTIFACTS.length; i++) if (D.ARTIFACTS[i].id === id) return D.ARTIFACTS[i];
  return null;
}

function nativeHandCount(p) {
  var count = 0;
  for (var nh = 0; nh < p.abilities.length; nh++) {
    if (!p.abilities[nh].stolen) count++;
  }
  return count;
}

function abilityById(id) {
  for (var i = 0; i < D.CHARACTERS.length; i++) {
    var list = D.CHARACTERS[i].abilities;
    for (var j = 0; j < list.length; j++) if (list[j].id === id) return list[j];
  }
  return null;
}

/* ---------- создание партии ---------- */

function newGame(opts) {
  opts = opts || {};
  var count = Math.max(2, Math.min(6, opts.count || 4));
  var seed = opts.seed;
  if (seed === undefined || seed === null || !isFinite(seed)) seed = Math.floor(Math.random() * 900000) + 100000;
  seed = Math.abs(Math.floor(seed)) % 1000000000;

  var s = {
    freeArtifacts: !!opts.freeArtifacts,
    preferExtra: !!opts.preferExtra,
    preferShield: !!opts.preferShield,
    priority: !!opts.priority,
    counterAware: !!opts.counterAware,
    fairBots: !!opts.fairBots,
    aggression: opts.aggression || 0,
    caution: opts.caution || 0,
    seed: seed,
    rngState: seed | 0,
    round: 1,
    turn: 0,
    phase: 'pick',
    winner: null,
    deck: [],
    oldDiscard: [],
    newDiscard: [],
    recycling: false,
    players: [],
    events: [],
    pickOrder: [],
    pickIndex: 0,
    humanIdx: opts.humanIdx === undefined ? -1 : opts.humanIdx,
    pendingSkip: null,
    pendingChoice: null,
    pendingDiscard: null,
    pendingDeck: null,
    forbidOwner: null,
    pendingPsyhoz: null,
    pendingAbility: null,
    pendingPyanaya: null,
    freeActionPending: null
  };

  var chars = opts.chars ? opts.chars.map(charById) : shuffle(s, D.CHARACTERS).slice(0, count);
  for (var i = 0; i < count; i++) {
    var ch = chars[i % chars.length];
    s.players.push(makePlayer(i, ch, !!opts.noArtifactLimit));
    if (opts.comboMode) s.players[s.players.length - 1].comboMode = true;
  }

  if (opts.mixed) {
    var styles = ['aggro', 'aggro', 'caution', 'caution'];
    for (var mi = styles.length - 1; mi > 0; mi--) {
      var mj = Math.floor(rand(s) * (mi + 1));
      var tmpS = styles[mi];
      styles[mi] = styles[mj];
      styles[mj] = tmpS;
    }
    for (var si = 0; si < s.players.length; si++) {
      s.players[si].style = styles[si] || 'normal';
    }
  }

  /* заданный набор стилей: 'random' означает случайный стиль в этой партии */
  if (opts.styles) {
    var pool = ['aggro', 'caution', 'normal'];
    for (var psi = 0; psi < s.players.length; psi++) {
      var want = opts.styles[psi] || 'normal';
      if (want === 'random') want = pool[Math.floor(rand(s) * pool.length)];
      s.players[psi].style = want;
    }
  }

  s.deck = shuffle(s, D.ARTIFACTS.map(function (a) { return a.id; }));

  /* сначала все выбирают руку, потом колода артефактов раздаётся */
  var need = s.players.map(function (p) { return p.handLimit; });
  var guard = 0;
  while (need.some(function (n) { return n > 0; }) && guard++ < 100) {
    for (var q = 0; q < count; q++) {
      if (need[q] > 0) {
        s.pickOrder.push(q);
        need[q]--;
      }
    }
  }
  s.pickIndex = 0;
  return s;
}

function makePlayer(idx, ch, noArtifactLimit) {
  return {
    idx: idx,
    charId: ch.id,
    name: ch.name,
    full: ch.full,
    gen: ch.gen,
    acc: ch.acc,
    dat: ch.dat,
    world: ch.world,
    hp: ch.hp,
    maxHp: ch.hp,
    dmg: ch.dmg,
    mental: ch.mental,
    maxMental: ch.mental,
    mana: ch.mana,
    maxMana: ch.mana,
    handLimit: ch.handLimit,
    artifactLimit: noArtifactLimit ? 99 : (ch.artifactLimit || 5),
    hand: [],
    abilities: [],
    pool: ch.abilities.slice(),
    oldDiscard: [],
    newDiscard: [],
    style: 'normal',
    shieldCap: ch.shieldCap || 5,
    shield: 0,
    shieldCards: [],
    passiveUsed: {},
    shieldForever: false,
    shieldPunish: 0,
    shieldAllPunish: 0,
    retal: 0,
    reduce: 0,
    reduceTurns: 0,
    reduceFromShield: false,
    buff: 0,
    skipNext: 0,
    noAttack: 0,
    noAbilities: 0,
    noArtifacts: 0,
    noTakeArtifacts: 0,
    noTargetIdx: null,
    tauntDamage: 0,
    tauntFrom: null,
    tax: 0,
    dot: 0,
    weakened: 0,
    weakenTurns: 0,
    buffAll: 0,
    buffTurns: 0,
    forceAttack: null,
    forceNot: null,
    restrictTarget: null,
    restrictArmed: false,
    noAttackAt: null,
    noAttackAtArmed: false,
    blockNext: 0,
    extraActions: 0,
    grantedThisAction: false,
    tookArtifact: false,
    skipGivenThisTurn: false,
    comboMode: false,
    comboAltarUsed: false,
    comboNeuroUsed: false,
    scanOwner: null,
    scanDelay: 0,
    scanBonusUsed: false,
    scanBonusTarget: null,
    antiChain: [],
    antiPending: false,
    antiChoicePending: false,
    antiDamage: 0,
    antiArtifacts: false,
    lastHitBy: {},
    lastDamage: 0,
    lastAttacker: null,
    alive: true
  };
}

/* ---------- выбор руки ---------- */

/* Карта, которую даст обмен на способность прямо сейчас. */
function nextExchangeCard(p) {
  if (p.pool.length > 0) return p.pool[p.pool.length - 1];
  if (p.oldDiscard.length > 0) return p.oldDiscard[p.oldDiscard.length - 1];
  return null;
}

function pickOptions(s) {
  if (s.phase !== 'pick') return [];
  var p = s.players[s.pickOrder[s.pickIndex]];
  return p ? p.pool.slice() : [];
}

function pickOwner(s) {
  return s.phase === 'pick' ? s.pickOrder[s.pickIndex] : -1;
}

function pickAbility(s, abilityId) {
  if (s.phase !== 'pick') return { ok: false, text: 'Выбор уже закончен.' };
  var p = s.players[s.pickOrder[s.pickIndex]];
  if (!p) return { ok: false, text: 'Некому выбирать.' };
  var idx = -1;
  for (var i = 0; i < p.pool.length; i++) if (p.pool[i].id === abilityId) { idx = i; break; }
  if (idx < 0) return { ok: false, text: 'Такой способности нет в вашем пуле.' };
  if (nativeHandCount(p) >= p.handLimit) return { ok: false, text: 'Рука заполнена.' };
  var ab = p.pool.splice(idx, 1)[0];
  p.abilities.push(ab);
  s.pickIndex++;
  if (s.pickIndex >= s.pickOrder.length) {
    s.phase = 'main';
    s.turn = 0;
    dealStartArtifacts(s);
  }
  return { ok: true, text: p.name + ' берёт в руку «' + ab.name + '».' };
}

function dealStartArtifacts(s) {
  /* все начинают без артефактов: первый берётся уже в игре */
  return;
}

function abilityOptions(s, p) {
  return p.abilities.map(function (a, i) {
    var cost = a.cost;
    if (a.modes) cost = Math.min.apply(null, a.modes.map(function (m) { return m.cost; }));
    return { index: i, label: a.name, cost: cost, affordable: p.mana >= cost + p.tax };
  });
}

/* ---------- цели ---------- */

function neighbors(s, idx) {
  var out = [];
  for (var i = 1; i < s.players.length; i++) {
    var li = (idx - i + s.players.length) % s.players.length;
    if (s.players[li].alive) { out.push(li); break; }
  }
  for (var j = 1; j < s.players.length; j++) {
    var ri = (idx + j) % s.players.length;
    if (s.players[ri].alive) {
      if (out.indexOf(ri) === -1) out.push(ri);
      break;
    }
  }
  return out;
}

function playerTargets(s, p) {
  var out = [];
  for (var i = 0; i < s.players.length; i++) {
    if (i !== p.idx && s.players[i].alive) out.push({ index: i, label: s.players[i].name });
  }
  return out;
}

/* ---------- урон и щит ---------- */

function hitRecordOf(rec) {
  if (!rec) return null;
  if (typeof rec === 'number') return { hp: rec, shield: 0, total: rec, broke: false, cards: [] };
  return rec;
}

function hitTotalOf(rec) {
  var hr = hitRecordOf(rec);
  if (!hr) return 0;
  return hr.total !== undefined && hr.total !== null ? hr.total : ((hr.hp || 0) + (hr.shield || 0));
}

/* отмена последнего урона: вернуть здоровье и щит, а если щит был разрушен — и его карту */
function restoreCancelledHit(p, rec) {
  var hr = hitRecordOf(rec) || { hp: 0, shield: 0, total: 0, broke: false, cards: [] };
  var hpBefore = p.hp;
  p.hp = Math.min(p.maxHp, p.hp + (hr.hp || 0));
  var healed = p.hp - hpBefore;
  var shieldAdded = 0;
  var cardBack = false;
  if (hr.shield > 0) {
    var room = Math.max(0, p.shieldCap - p.shield);
    shieldAdded = Math.min(hr.shield, room);
    p.shield += shieldAdded;
    if (hr.broke && hr.cards && hr.cards.length && p.shieldCards.length === 0) {
      p.shieldCards = hr.cards.map(function (c) { return { value: c.value }; });
      cardBack = true;
    }
  }
  return { healed: healed, shield: shieldAdded, card: cardBack };
}

function noteAntiHit(s, t, attackerIdx, events) {
  if (attackerIdx === null || attackerIdx === undefined || attackerIdx === t.idx) {
    t.antiChain = [];
    return;
  }
  if (!t.antiChain) t.antiChain = [];
  var ch = t.antiChain;
  if (ch.length >= 2 && ch[0] !== ch[1] && ch[0] !== attackerIdx && ch[1] !== attackerIdx) {
    t.antiChain = [];
    if (!t.antiPending) {
      t.antiPending = true;
      events.push(t.name + ': анти-бутерброд — на следующем ходу можно выбрать бафф.');
    }
  } else {
    ch.push(attackerIdx);
    if (ch.length > 2) ch.shift();
  }
}

function damage(s, targetIdx, amount, events, opts) {
  opts = opts || {};
  var t = s.players[targetIdx];
  if (!t || !t.alive || amount <= 0) return 0;

  /* источник урона */
  var srcKind = opts.sourceKind;
  if (!srcKind && opts.attacker !== undefined && opts.attacker !== null) {
    var srcP = s.players[opts.attacker];
    srcKind = srcP && srcP._actingKind ? srcP._actingKind : 'ability';
  }
  srcKind = srcKind || 'ability';

  /* Дымовая шашка */
  if (t.smoke && srcKind !== 'artifact') {
    events.push('Дымовая шашка: удар не достигает ' + t.acc + '.');
    return 0;
  }

  var dmg = amount;

  /* Мутация */
  if (opts.attacker !== undefined && opts.attacker !== null) {
    var mutP = s.players[opts.attacker];
    if (mutP && mutP.mutated) {
      dmg = Math.max(1, dmg - 2);
      events.push('Мутация: ' + mutP.name + ' бьёт на 2 слабее.');
    }
  }
  if (t.mutated) {
    dmg = Math.max(1, dmg - 2);
    events.push('Мутация: ' + t.name + ' получает на 2 меньше.');
  }

  /* Григорий: три артефакта в руке — получает на единицу меньше */


  /* Боря: при недостаче четырёх энергии получает на единицу больше */
  if (t.charId === 'borya') {
    var missBD = Math.max(0, t.maxMana - t.mana);
    if (missBD >= 4) dmg = dmg + 1;
  }

  /* Маг: усиление всех своих эффектов на два хода */
  if (opts && opts.attacker !== undefined && opts.attacker !== null) {
    var atkP = s.players[opts.attacker];
    if (atkP && atkP.buffAll) dmg = dmg + atkP.buffAll;
    if (atkP && atkP.antiDamage > 0 && opts.attacker !== targetIdx) {
      dmg = dmg + atkP.antiDamage;
      events.push('Анти-бутерброд: урон +' + atkP.antiDamage + '.');
    }
  }

  /* Системный аудит: помеченная цель получает от Мирай на 2 больше */
  if (opts && opts.attacker !== undefined && opts.attacker !== null &&
      t.auditBonus > 0 && t.auditOwner === opts.attacker) {
    dmg = dmg + t.auditBonus;
    events.push('Аудит: урон по ' + t.dat + ' увеличен на ' + t.auditBonus + '.');
  }

  /* Фотонный барьер: весь следующий урон блокируется целиком */
  if (dmg > 0 && t.blockNext > 0) {
    events.push('Фотонный барьер поглотил весь удар: ' + dmg + '.');
    t.blockNext = 0;
    return 0;
  }

  /* реакция защищающегося */
  dmg = tryReaction(s, targetIdx, dmg, events, opts);

  /* снижение урона срабатывает раньше щита: щит получает уже уменьшенный урон */
  if (dmg > 0 && t.reduce > 0) {
    var cutEarly = Math.min(t.reduce, dmg);
    dmg = Math.max(1, dmg - cutEarly);
    events.push('Защита ' + t.gen + ' гасит ' + cutEarly + '.');
  }

  var hitShieldLost = 0;
  var hitShieldBroke = false;
  var hitShieldCards = [];
  var barrierArmed = !!(opts && opts.directed === true && opts.attacker !== undefined && opts.attacker !== null &&
    opts.attacker !== targetIdx && !opts.noRetal && t.retal > 0 && t.shield > 0);
  var barrierAmount = t.retal || 0;
  if (!opts.pierce && dmg > 0) {
    if (t.shield > 0) {
      var absorbed = Math.min(t.shield, dmg);
      hitShieldLost = absorbed;
      t.shield -= absorbed;
      dmg -= absorbed;
      events.push(t.name + ': щит поглотил ' + absorbed + (t.shield > 0 ? ', осталось ' + t.shield : ', щит разрушен') + '.');
      if (t.shield <= 0) {
        hitShieldBroke = true;
        if (t.shieldCards.length) {
          hitShieldCards = t.shieldCards.slice();
          t.shieldCards = [];
          events.push('Щит ' + t.gen + ' разрушен, карта уходит в сброс.');
        }
        t.retal = 0;
      }

      if (t.shield <= 0 && t.reduceFromShield) {
        t.reduce = 0;
        t.reduceTurns = 0;
        t.reduceFromShield = false;
        events.push('Снижение урона от щита закончилось.');
      }
      if (t.shield <= 0 && t.shieldAllPunish) {
        for (var sp = 0; sp < s.players.length; sp++) {
          var psp = s.players[sp];
          if (!psp.alive) continue;
          psp.mana = Math.max(0, psp.mana - t.shieldAllPunish);
        }
        events.push('Щит разрушен: все теряют по ' + t.shieldAllPunish + ' энергии.');
        t.shieldAllPunish = 0;
      }
      if (t.shield <= 0 && t.shieldPunish && opts.attacker !== undefined) {
        s.players[opts.attacker].mana = Math.max(0, s.players[opts.attacker].mana - t.shieldPunish);
        events.push('Щит разрушен: ' + s.players[opts.attacker].name + ' теряет ' + t.shieldPunish + ' энергии.');
        t.shieldPunish = 0;
      }
    }
  }

  var hitHpLost = dmg > 0 ? dmg : 0;
  if (opts && opts.attacker !== undefined && opts.attacker !== null && (hitShieldLost > 0 || hitHpLost > 0)) {
    if (!t.lastHitBy) t.lastHitBy = {};
    t.lastHitBy[opts.attacker] = {
      hp: hitHpLost,
      shield: hitShieldLost,
      total: hitShieldLost + hitHpLost,
      broke: hitShieldBroke,
      cards: hitShieldCards
    };
  }
  if (hitShieldLost + hitHpLost > 0) {
    if (opts && opts.attacker !== undefined && opts.attacker !== null) noteAntiHit(s, t, opts.attacker, events);
    else if (!opts || !opts.noAnti) t.antiChain = [];
  }
  if (barrierArmed && (hitShieldLost + hitHpLost) > 0) {
    var barrierTarget = s.players[opts.attacker];
    if (barrierTarget && barrierTarget.alive) {
      events.push('Хмельный барьер срабатывает.');
      damage(s, opts.attacker, barrierAmount, events, { directed: true, noAnti: true, noRetal: true });
    }
  }
  if (dmg <= 0) return 0;

  t.hp -= dmg;
  if (opts && opts.drain) {
    var drainName = s.players[opts.attacker] ? s.players[opts.attacker].name : '';
    events.push(drainName + ' забирает ' + dmg + ' здоровья у ' + t.gen + '. Осталось ' + Math.max(0, t.hp) + ' из ' + t.maxHp + '.');
  } else {
    events.push(t.name + ' получает ' + dmg + '. Осталось ' + Math.max(0, t.hp) + ' из ' + t.maxHp + '.');
  }

  t.lastDamage = dmg;
  t.lastAttacker = opts && opts.attacker !== undefined ? opts.attacker : null;

  /* контракт: бьющий лечится */
  if (opts.attacker !== undefined && t.marked) {
    var healer = s.players[opts.attacker];
    var before = healer.hp;
    healer.hp = Math.min(healer.maxHp, healer.hp + t.marked);
    if (healer.hp > before) events.push('Контракт: ' + healer.name + ' восстанавливает ' + (healer.hp - before) + '.');
  }

  if (t.hp <= 0) {
    t.hp = 0;
    t.alive = false;
    events.push(t.name + ' выбывает.');
    /* накопленные артефакты уходят в общий сброс, а не исчезают */
    if (t.hand.length) {
      var droppedCount = t.hand.length;
      while (t.hand.length) pileArtifact(s, t.hand.pop());
      events.push('Его артефакты уходят в сброс: ' + droppedCount + '.');
    }
    t.shield = 0;
    t.shieldCards = [];
  }
  return dmg;
}

/* ---------- реакции ---------- */

/* убьёт ли этот урон: с учётом щита и снижения урона */
function wouldBeLethal(v, amount, opts) {
  var dmg = amount;
  if (!opts || !opts.pierce) dmg = Math.max(0, dmg - (v.shield || 0));
  if (dmg > 0 && v.reduce > 0) dmg = Math.max(1, dmg - v.reduce);
  return dmg >= v.hp;
}

function tryReaction(s, victimIdx, amount, events, opts) {
  var v = s.players[victimIdx];
  for (var i = 0; i < v.abilities.length; i++) {
    var ab = v.abilities[i];
    if (!ab.reaction) continue;
    if (v.mana < ab.cost) continue;

    if (ab.id === 'parashyut' && v.hp > 10) continue;
    if (ab.id === 'pyanaya' && opts.directed === false) continue;
    if (ab.id === 'parirovanie' && opts.directed === false) continue;

    /* эти две срабатывают только тогда, когда урон смертелен */
    if ((ab.id === 'parirovanie' || ab.id === 'pyanaya' || ab.id === 'fazovyi') && !wouldBeLethal(v, amount, opts)) continue;

    v.mana -= ab.cost;
    v.abilities.splice(i, 1);
    pileAfterUse(s, v, ab, events);
    events.push(v.name + ' играет реакцию «' + ab.name + '».');

    if (ab.id === 'parashyut') {
      var before = v.hp;
      v.hp = Math.min(v.maxHp, v.hp + 5);
      v.shield = Math.max(v.shield, 4);
      events.push('Урон отменён, ' + v.name + ' восстанавливает ' + (v.hp - before) + ' и получает щит.');
      return 0;
    }
    if (ab.id === 'fazovyi') {
      events.push(v.name + ' отменяет полученный урон.');
      return 0;
    }
    if (ab.id === 'parirovanie') {
      if (opts.attacker !== undefined) {
        events.push('Парирование: весь удар возвращается нападающему.');
        damage(s, opts.attacker, amount, events, { pierce: true });
      }
      return 0;
    }
    if (ab.id === 'pyanaya') {
      events.push('Пьяная траектория: смертельный урон отменён.');
      return 0;
    }
  }
  return amount;
}

/* ---------- операции ---------- */

function effectSource(ctx, actor) {
  var name = ctx && ctx.sourceName ? ctx.sourceName : '';
  var who = actor && actor.name ? actor.name : '';
  if (name && who) return name + ' (' + who + ')';
  return name || who;
}

/* убьёт ли применение карты самого игрока своим уроном */
function selfDamageWouldKill(p, ops) {
  var hp = p.hp;
  var shield = p.shield || 0;
  var reduce = p.reduce || 0;
  for (var i = 0; i < (ops || []).length; i++) {
    var o = ops[i];
    if (!o || o.t !== 'dmg') continue;
    if (o.who && o.who !== 'self') continue;
    var d = o.n || 0;
    if (!o.pierce) {
      var absorbed = Math.min(shield, d);
      shield -= absorbed;
      d -= absorbed;
    }
    if (d > 0 && reduce > 0) d = Math.max(1, d - reduce);
    if (d > 0) {
      if (d >= hp) return true;
      hp -= d;
    }
  }
  return false;
}

function applyOps(s, actor, ops, ctx, events) {
  /* прибавка к урону одна на всё действие: срабатывает на каждый урон, кроме своего */
  var buffAllowed = !(actor.charId === 'hrom' && ctx && ctx.sourceKind === 'artifact' && ctx.sourceWorld !== 'cyber');
  var actionBuff = actor.buff > 0 && buffAllowed ? actor.buff : 0;
  var buffUsed = false;

  function useBuff() {
    if (!actionBuff) return 0;
    buffUsed = true;
    return actionBuff;
  }

  for (var i = 0; i < ops.length; i++) {
    var op = ops[i];
    var targets = resolveTargets(s, actor, op, ctx);
    var amount = op.n;

    switch (op.t) {
      case 'dmgNoEnergy': {
        /* урон 3, но 4 если у цели нет энергии (проверяем до списания) */
        var opBonusNE = 0;
        if (actionBuff > 0 && op.who !== 'self') opBonusNE = useBuff();
        for (var ne = 0; ne < targets.length; ne++) {
          var tne = s.players[targets[ne]];
          var baseNE = tne.mana === 0 ? (op.zeroN || op.n) : op.n;
          damage(s, targets[ne], baseNE + opBonusNE, events, { attacker: actor.idx, directed: op.who === 'target' });
        }
        break;
      }

      case 'dmg':
        /* прибавка к урону работает от любого источника: атака, способность, артефакт */
        var opBonus = 0;
        if (actionBuff > 0 && op.who !== 'self') opBonus = useBuff();
        for (var d = 0; d < targets.length; d++) {
          var amountNow = amount + opBonus;
          var dealt = damage(s, targets[d], amountNow, events, { attacker: actor.idx, pierce: op.pierce, directed: op.who === 'target' });
          if (actor.charId === 'lyusya' && targets.length > 1 && dealt > 0) {
            if (actor.hand.length < actor.artifactLimit) {
              if (!s.deck.length) reshuffleDeck(s, events);
              if (s.deck.length) {
                actor.hand.push(s.deck.shift());
                events.push('Хайп: Люся берёт артефакт.');
              }
            } else {
              events.push('Хайп: рука артефактов полна.');
            }
          }
          if (op.leechPerTarget && dealt > 0) {
            actor.hp = Math.min(actor.maxHp, actor.hp + op.leechPerTarget);
            events.push(actor.name + ' восстанавливает ' + op.leechPerTarget + ' за задетую цель.');
          }
          if (op.leech && dealt > 0) {
            actor.hp = Math.min(actor.maxHp, actor.hp + dealt);
            events.push(actor.name + ' восстанавливает ' + dealt + ' здоровья.');
          }
        }
        break;

      case 'dmgMissing':
        var ownMissing = Math.max(0, actor.maxHp - actor.hp);
        var ownBonus = Math.floor(ownMissing / op.per);
        var buffMissing = useBuff();
        for (var m = 0; m < targets.length; m++) {
          var missVal = op.base + ownBonus + buffMissing;
          damage(s, targets[m], missVal, events, { attacker: actor.idx, directed: op.who === 'target' });
        }
        break;

      case 'dmgMissingMental':
        var buffMental = useBuff();
        for (var mm = 0; mm < targets.length; mm++) {
          var tm = s.players[targets[mm]];
          var lack = Math.max(0, tm.maxMental - tm.mental);
          var val = Math.min(op.max, lack + op.bonus) + buffMental;
          damage(s, targets[mm], val, events, { attacker: actor.idx, directed: op.who === 'target' });
        }
        break;

      case 'dmgDiff':
        var buffDiff = useBuff();
        for (var dd = 0; dd < targets.length; dd++) {
          var td = s.players[targets[dd]];
          var diff = td.hp - actor.hp;
          if (diff > 0) {
            damage(s, targets[dd], Math.min(op.max, diff) + buffDiff, events, { attacker: actor.idx, directed: op.who === 'target' });
          }
        }
        break;

      case 'dmgBonusArtifacts':
        /* базовый урон плюс надбавка, если у цели достаточно артефактов */
        var buffArtBonus = useBuff();
        for (var dba = 0; dba < targets.length; dba++) {
          var dbaT = s.players[targets[dba]];
          var dbaBonus = dbaT.hand.length >= op.need ? op.bonus : 0;
          events.push(dbaT.name + ': артефактов ' + dbaT.hand.length + ', урон ' + (op.base + dbaBonus) + '.');
          damage(s, targets[dba], op.base + dbaBonus + buffArtBonus, events, { attacker: actor.idx, directed: op.who === 'target' });
        }
        break;

      case 'dmgIfArtifacts':
        /* добавляет урон, если у цели достаточно артефактов */
        var buffArt = useBuff();
        for (var da = 0; da < targets.length; da++) {
          var daTarget = s.players[targets[da]];
          if (daTarget.hand.length >= op.need) {
            damage(s, targets[da], amount + buffArt, events, { attacker: actor.idx, directed: op.who === 'target' });
            events.push(daTarget.name + ': артефактов ' + daTarget.hand.length + ', урона больше.');
          }
        }
        break;

      case 'shieldBreaker':
        var buffBreaker = useBuff();
        for (var sb = 0; sb < targets.length; sb++) {
          var tsb = s.players[targets[sb]];
          var breakBonus = buffBreaker;
          if (tsb.shield > 0) {
            damage(s, targets[sb], op.through + breakBonus, events, { attacker: actor.idx, pierce: true, directed: op.who === 'target' });
            var shieldBonus = breakBonus + (actor.buffAll || 0);
            if (actor.antiDamage > 0 && actor.idx !== targets[sb]) shieldBonus += actor.antiDamage;
            if (tsb.auditBonus > 0 && tsb.auditOwner === actor.idx) shieldBonus += tsb.auditBonus;
            var shieldCut = Math.min(tsb.shield, op.toShield + shieldBonus);
            tsb.shield = Math.max(0, tsb.shield - op.toShield - shieldBonus);
            events.push('Щит ' + tsb.gen + ' срезан на ' + shieldCut + '.');
            clearShieldIfBroken(s, tsb, events, actor.idx);
          } else {
            damage(s, targets[sb], op.plain + breakBonus, events, { attacker: actor.idx, directed: op.who === 'target' });
          }
        }
        break;

      case 'heal':
        for (var h = 0; h < targets.length; h++) {
          var th = s.players[targets[h]];
          if (!th.alive) continue;
          var healAmount = amount;
          if (op.lowHp !== undefined && th.hp <= op.lowHp) healAmount = op.lowN;
          if (th.charId === 'grog' && th.hp <= 12) healAmount += 1;
          if (th.charId === 'grigori' && th.hand.length >= 4) healAmount += 1;
          var beforeH = th.hp;
          th.hp = Math.min(th.maxHp, th.hp + healAmount);
          events.push(th.name + ' восстанавливает ' + (th.hp - beforeH) + ', теперь ' + th.hp + '.');
          if (th.dot > 0) {
            th.dot = 0;
            events.push('Отложенный урон снят лечением.');
          }
        }
        break;

      case 'drainHp':
        for (var dh = 0; dh < targets.length; dh++) {
          var lost = Math.min(s.players[targets[dh]].hp, op.n);
          var drainHealBefore = actor.hp;
          damage(s, targets[dh], lost, events, { attacker: actor.idx, pierce: true, drain: true, directed: op.who === 'target' });
          actor.hp = Math.min(actor.maxHp, actor.hp + lost);
          if (actor.hp > drainHealBefore) events.push(actor.name + ' восстанавливает ' + (actor.hp - drainHealBefore) + ' здоровья.');
        }
        break;

      case 'shield':
        if (actor.shield <= 0 && actor.shieldCards.length) actor.shieldCards = [];
        var shieldVal = amount;
        if (op.lessIfNoArtifact !== undefined && !actor.hand.length) shieldVal = op.lessIfNoArtifact;
        if (op.lessIfFewArtifacts !== undefined && actor.hand.length < (op.richAt || 1)) shieldVal = op.lessIfFewArtifacts;
    

        var maxCards = actor.charId === 'heil' ? 2 : 1;
        var cards = actor.shieldCards;

        /* пока активные карты щита не сброшены, новые ставить нельзя */
        if (cards.length >= maxCards) {
          events.push('Активная карта щита уже есть.');
          break;
        }
        cards.push({ value: shieldVal });
        actor.shield += shieldVal;
        if (actor.shield > actor.shieldCap) {
          var over = actor.shield - actor.shieldCap;
          actor.shield = actor.shieldCap;
          var last = cards[cards.length - 1];
          last.value = Math.max(0, last.value - over);
          if (last.value === 0) cards.pop();
        }
        actor.shieldForever = true;
        if (op.retal) actor.retal = op.retal;
        if (op.punish) actor.shieldPunish = op.punish;
        if (op.punishAll) actor.shieldAllPunish = op.punishAll;
        if (op.reduce) {
    actor.reduce = Math.max(actor.reduce, op.reduce);
    actor.reduceFromShield = true;
  }
        events.push('Щит ' + actor.gen + ': ' + actor.shield + ' из ' + actor.shieldCap + '.');
        break;

      case 'shieldDown':
        for (var sd = 0; sd < targets.length; sd++) {
          var tsd = s.players[targets[sd]];
          if (tsd.shield > 0) {
            tsd.shield = Math.max(0, tsd.shield - op.n);
            events.push('Щит ' + tsd.gen + ' уменьшен до ' + tsd.shield + '.');
            clearShieldIfBroken(s, tsd, events, actor.idx);
          }
        }
        break;

      case 'energy':
        for (var e = 0; e < targets.length; e++) {
          var te = s.players[targets[e]];
          if (op.n < 0) te.mana = Math.max(0, te.mana + op.n);
          else te.mana = Math.min(te.maxMana, te.mana + op.n);
          events.push(te.name + ': энергия ' + te.mana + '.');
        }
        break;

      case 'mental':
        for (var mnt = 0; mnt < targets.length; mnt++) {
          var tmn = s.players[targets[mnt]];
          if (op.n === -99) tmn.mental = 0;
          else if (op.n < 0) tmn.mental = Math.max(0, tmn.mental + op.n);
          else tmn.mental = Math.min(tmn.maxMental, tmn.mental + op.n);
          events.push(tmn.name + ': менталка ' + tmn.mental + '.');
        }
        break;

      case 'skip': {
        var skipWithDamage = (op.forceByDamage === true);
        if (actor.skipGivenThisTurn && !skipWithDamage) {
          events.push(actor.name + ' уже наложил пропуск хода в этом ходу.');
          break;
        }

        var skipNames = [];
        for (var sk = 0; sk < targets.length; sk++) {
          s.players[targets[sk]].skipNext = 1;
          skipNames.push(s.players[targets[sk]].name);
        }
        actor.skipGivenThisTurn = true;
        events.push('Пропуск хода: ' + (skipNames.length ? skipNames.join(', ') + ' пропустит следующий ход.' : 'цели нет.'));
        break;
      }

      case 'dot':
        for (var dt = 0; dt < targets.length; dt++) {
          s.players[targets[dt]].dot = Math.max(s.players[targets[dt]].dot, op.n);
        }
        events.push('Дебаф: ' + op.n + ' урона в конце хода цели, если не вылечится.');
        break;

      case 'noAttack':
        for (var na = 0; na < targets.length; na++) {
          s.players[targets[na]].noAttack = 1;
          s.players[targets[na]].noAttackBy = effectSource(ctx, actor);
        }
        events.push('Запрет обычной атаки.');
        break;

      case 'noAttackAt':
        for (var naa = 0; naa < targets.length; naa++) {
          s.players[targets[naa]].noAttackAt = actor.idx;
          s.players[targets[naa]].noAttackAtArmed = false;
          events.push(s.players[targets[naa]].name + ' не сможет обычной атакой бить ' + actor.acc + ' до конца своего следующего хода.');
        }
        break;

      case 'noAbilities':
        for (var nab = 0; nab < targets.length; nab++) {
          s.players[targets[nab]].noAbilities = 1;
          s.players[targets[nab]].noAbilitiesBy = effectSource(ctx, actor);
        }
        events.push('Запрет способностей.');
        break;

      case 'noTakeArtifacts':
        for (var nta = 0; nta < targets.length; nta++) {
          s.players[targets[nta]].noTakeArtifacts = 1;
          s.players[targets[nta]].noTakeArtifactsBy = effectSource(ctx, actor);
        }
        events.push('Запрет брать артефакты из колоды.');
        break;

      case 'noArtifacts':
        for (var nar = 0; nar < targets.length; nar++) {
          s.players[targets[nar]].noArtifacts = 1;
          s.players[targets[nar]].noArtifactsBy = effectSource(ctx, actor);
        }
        events.push('Запрет артефактов.');
        break;

      case 'noAttackNeighbors': {
        var nb = neighbors(s, actor.idx);
        for (var nn = 0; nn < nb.length; nn++) {
          var trapped = s.players[nb[nn]];
          trapped.noTargetIdx = actor.idx;
          trapped.noTargetOwner = actor.idx;
          if (trapped.tauntDamage > 0 && trapped.forceAttack === actor.idx) {
            trapped.tauntDamage = 0;
            trapped.tauntFrom = null;
            trapped.forceAttack = null;
            events.push('Рёв снят: ' + actor.name + ' под защитой ловушки.');
          }
          events.push(trapped.name + ' не может наносить урон ' + actor.dat + '.');
        }
        break;
      }

      case 'stealArtifact':
        for (var sa = 0; sa < targets.length; sa++) {
          var tsa = s.players[targets[sa]];
          for (var k = 0; k < (op.n || 1); k++) {
            if (!tsa.hand.length) break;
            if (actor.hand.length >= actor.artifactLimit) break;
            var card = tsa.hand.splice(Math.floor(rand(s) * tsa.hand.length), 1)[0];
            actor.hand.push(card);
            events.push(actor.name + ' забирает ' + artifactById(card).name + '.');
          }
        }
        break;

      case 'giveArtifact':
        if (actor.hand.length) {
          var giver = actor.hand.shift();
          s.players[targets[0]].hand.push(giver);
          events.push(actor.name + ' отдаёт ' + artifactById(giver).name + '.');
        }
        break;

      case 'discardArtifact':
        if (ctx && ctx.skipDiscardArtifact) break;
        var dcountA = op.n || 1;
        var forcedDiscard = ctx && ctx.discardIndex !== undefined ? ctx.discardIndex : null;
        var forcedList = ctx && ctx.discardIndices !== undefined ? ctx.discardIndices : null;
        for (var dca = 0; dca < targets.length; dca++) {
          var tdc = s.players[targets[dca]];
          if (!tdc.hand.length) {
            events.push(tdc.name + ': сбрасывать нечего.');
            continue;
          }
          if (forcedList && forcedList.length) {
            var idxCopy = forcedList.slice().sort(function (a, b) { return b - a; });
            for (var fi = 0; fi < idxCopy.length && fi < dcountA; fi++) {
              var fIdx = idxCopy[fi];
              if (fIdx < 0 || fIdx >= tdc.hand.length) continue;
              var fDropped = tdc.hand.splice(fIdx, 1)[0];
              pileArtifact(s, fDropped);
              events.push(tdc.name + ' сбрасывает ' + artifactById(fDropped).name + '.');
            }
            continue;
          }
          for (var dcA = 0; dcA < dcountA; dcA++) {
            if (!tdc.hand.length) break;
            var dropIdx = Math.floor(rand(s) * tdc.hand.length);
            if (forcedDiscard !== null && forcedDiscard >= 0 && forcedDiscard < tdc.hand.length) dropIdx = forcedDiscard;
            var dropped = tdc.hand.splice(dropIdx, 1)[0];
            pileArtifact(s, dropped);
            events.push(tdc.name + ' сбрасывает ' + artifactById(dropped).name + '.');
          }
        }
        break;

      case 'discardOrDamage':
        for (var dod = 0; dod < targets.length; dod++) {
          var tdod = s.players[targets[dod]];
          var hadSomething = false;
          if (tdod.abilities.length) {
            var lostD = tdod.abilities.splice(Math.floor(rand(s) * tdod.abilities.length), 1)[0];
            pileAfterUse(s, tdod, lostD, events);
            events.push(tdod.name + ' теряет способность «' + lostD.name + '».');
            hadSomething = true;
          }
          if (tdod.hand.length) {
            var cardD = tdod.hand.splice(Math.floor(rand(s) * tdod.hand.length), 1)[0];
            pileArtifact(s, cardD);
            events.push(tdod.name + ' сбрасывает ' + artifactById(cardD).name + '.');
            hadSomething = true;
          }
          if (!hadSomething) {
            damage(s, targets[dod], op.n, events, { attacker: actor.idx, directed: op.who === 'target' });
          }
        }
        break;

      case 'discardAbility':
        for (var dab = 0; dab < targets.length; dab++) {
          var tda = s.players[targets[dab]];
          for (var q2 = 0; q2 < op.n; q2++) {
            if (!tda.abilities.length) break;
            var lost = tda.abilities.splice(Math.floor(rand(s) * tda.abilities.length), 1)[0];
            if (tda.pool.length > 0) tda.oldDiscard.push(lost); else tda.newDiscard.push(lost);
        moveNewDiscardToOld(tda, events);
            events.push(tda.name + ' теряет способность «' + lost.name + '».');
          }
        }
        break;

      case 'stealAbility':
        for (var sab = 0; sab < targets.length; sab++) {
          var tsa2 = s.players[targets[sab]];
          for (var q3 = 0; q3 < op.n; q3++) {
            if (!tsa2.abilities.length) break;
            var taken = tsa2.abilities.splice(Math.floor(rand(s) * tsa2.abilities.length), 1)[0];
            /* копия, чтобы метка «сворована» не оставалась на общей карте между партиями */
            taken = Object.assign({}, taken);
            taken.stolen = true;
            taken.stolenFrom = tsa2.name;
            var ownCount = actor.abilities.filter(function (x) { return !x.stolen; }).length;
            var stolenCount = actor.abilities.filter(function (x) { return x.stolen; }).length;
            if (ownCount >= actor.handLimit && stolenCount < 6) {
              actor.abilities.push(taken);
              events.push(actor.name + ' забирает способность «' + taken.name + '» сверх лимита руки.');
            } else if (ownCount < actor.handLimit) {
              actor.abilities.push(taken);
              events.push(actor.name + ' забирает способность «' + taken.name + '».');
            } else {
              tsa2.abilities.push(taken);
              events.push('Ворованных уже шесть, карта остаётся у цели.');
              break;
            }
          }
        }
        break;

      case 'returnAbility':
        for (var ra = 0; ra < op.n; ra++) {
          if (!actor.oldDiscard.length) break;
          if (nativeHandCount(actor) >= actor.handLimit) {
            events.push('Рука заполнена: способности сверх лимита не возвращаются.');
            break;
          }
          var back = actor.oldDiscard.pop();
          actor.abilities.push(back);
          events.push(actor.name + ' возвращает способность «' + back.name + '» в руку.');
        }
        break;

      case 'chooseAbility': {
        var cands = abilityCandidates(actor);
        var freeSlots = actor.handLimit - nativeHandCount(actor);
        var wantCount = Math.min(op.n || 1, Math.max(0, freeSlots));

        if (!cands.length) {
          events.push(actor.name + ': выбирать не из чего.');
          break;
        }

        if (wantCount <= 0) {
          events.push('Рука заполнена: способности не берутся.');
          break;
        }

        if (s.humanIdx === actor.idx) {
          s.pendingAbility = { actor: actor.idx, take: wantCount, chosen: 0, excludeId: null };
          events.push(actor.name + ' смотрит, какие способности можно взять.');
          break;
        }

        /* бот берёт первые попавшиеся из пула, затем из сбросов */
        for (var ca = 0; ca < wantCount; ca++) {
          var candList = abilityCandidates(actor, null);
          if (!candList.length) break;
          var pickC = candList[0];
          pickC.source.splice(pickC.index, 1);
          actor.abilities.push(pickC.card);
          events.push(actor.name + ' берёт «' + pickC.card.name + '» из ' + pickC.sourceName + '.');
        }
        break;
      }

      case 'drawAbility':
        for (var dra = 0; dra < op.n; dra++) {
          if (!actor.pool.length) break;
          var picked = actor.pool.shift();
          actor.abilities.push(picked);
          events.push(actor.name + ' берёт «' + picked.name + '» из колоды.');
        }
        break;

      case 'drawArtifact': {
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
      }
        break;

      case 'purge':
        actor.skipNext = 0;
        actor.noAttack = 0;
        actor.noAbilities = 0;
        actor.noArtifacts = 0;
        actor.weakened = 0;
        if (op.all) {
          actor.noTakeArtifacts = 0;
          actor.weakenTurns = 0;
          actor.dot = 0;
          actor.dotStart = false;
          actor.tax = 0;
          actor.forceAttack = null;
          actor.forceNot = null;
          actor.restrictTarget = null;
          actor.restrictArmed = false;
          actor.noTargetIdx = null;
          actor.noTargetOwner = null;
          actor.marked = 0;
          actor.markOwner = null;
          actor.auditBonus = 0;
          actor.auditOwner = null;
          actor.tauntDamage = 0;
          actor.tauntFrom = null;
        }
        events.push(actor.name + ' сбрасывает ' + (op.all ? 'все дебаффы' : 'контроль и запреты') + '.');
        break;

      case 'buff':
        actor.buff += op.n;
        events.push('Урон следующей атаки увеличен на ' + op.n + '.');
        break;

      case 'weaken':
        for (var wk = 0; wk < targets.length; wk++) {
      s.players[targets[wk]].weakened = op.n;
      s.players[targets[wk]].weakenTurns = op.turns || 1;
    }
        events.push('Цель бьёт слабее на ' + op.n + '.');
        break;

      case 'dmgReduce':
        actor.reduce = Math.max(actor.reduce, op.n);
        actor.reduceTurns = Math.max(actor.reduceTurns, op.turns || 1);
        events.push('Получаемый урон снижен на ' + op.n + ' на ' + (op.turns || 1) + ' хода.');
        break;

      case 'blockNext':
        actor.blockNext = 1;
        events.push('Фотонный барьер: весь следующий получаемый урон будет заблокирован до вашего следующего хода.');
        break;

      case 'negate':
        break;

      case 'extraAction':
        actor.extraActions += (op.n || 1);
        actor.grantedThisAction = true;
        events.push(actor.name + ' получает дополнительное действие.');
        break;

      case 'undoLastReturn': {
        var parryAtk = ctx && ctx.target !== undefined && ctx.target !== null ? ctx.target : actor.lastAttacker;
        var parryRec = hitRecordOf(actor.lastHitBy && parryAtk !== null && parryAtk !== undefined ? actor.lastHitBy[parryAtk] : null);
        var parryDmg = hitTotalOf(parryRec);
        if (!parryRec || parryDmg <= 0 || parryAtk === null || parryAtk === undefined) {
          events.push(actor.name + ' нечего парировать.');
          break;
        }
        if (actor.lastHitBy) delete actor.lastHitBy[parryAtk];
        if (actor.lastAttacker === parryAtk) { actor.lastDamage = 0; actor.lastAttacker = null; }
        var parryBack = restoreCancelledHit(actor, parryRec);
        if (parryBack.healed > 0) events.push(actor.name + ' возвращает ' + parryBack.healed + ' здоровья за последний урон.');
        if (parryBack.shield > 0) events.push(actor.name + ' восстанавливает ' + parryBack.shield + ' щита' + (parryBack.card ? ' и возвращает карту щита' : '') + '.');
        if (s.players[parryAtk] && s.players[parryAtk].alive) {
          events.push('Парирование: урон ' + parryDmg + ' возвращается ' + s.players[parryAtk].dat + '.');
          damage(s, parryAtk, parryDmg, events, { attacker: actor.idx });
        }
        break;
      }

      case 'reflectLast': {
        var reflectSrc = ctx && ctx.target !== undefined && ctx.target !== null ? ctx.target : actor.lastAttacker;
        var reflectRec = hitRecordOf(actor.lastHitBy && reflectSrc !== null && reflectSrc !== undefined ? actor.lastHitBy[reflectSrc] : null);
        var reflectDmg = hitTotalOf(reflectRec);
        if (!reflectRec || reflectDmg <= 0 || reflectSrc === null || reflectSrc === undefined) {
          events.push(actor.name + ' ещё не получал урон.');
          break;
        }
        if (actor.lastHitBy) delete actor.lastHitBy[reflectSrc];
        if (actor.lastAttacker === reflectSrc) { actor.lastDamage = 0; actor.lastAttacker = null; }
        var reflectBack = restoreCancelledHit(actor, reflectRec);
        if (reflectBack.healed > 0) events.push(actor.name + ' возвращает ' + reflectBack.healed + ' здоровья за последний урон.');
        if (reflectBack.shield > 0) events.push(actor.name + ' восстанавливает ' + reflectBack.shield + ' щита' + (reflectBack.card ? ' и возвращает карту щита' : '') + '.');

        /* вторая цель выбирается отдельно, но не из автора урона */
        var bounceTargets = [];
        for (var bi = 0; bi < s.players.length; bi++) {
          if (bi === actor.idx || bi === reflectSrc || !s.players[bi].alive) continue;
          bounceTargets.push(bi);
        }
        if (s.humanIdx === actor.idx && bounceTargets.length > 0) {
          s.pendingPyanaya = { actor: actor.idx, source: reflectSrc, amount: reflectDmg, candidates: bounceTargets };
          break;
        }
        if (bounceTargets.length > 0) {
          events.push('Пьяная траектория: урон ' + reflectDmg + ' направлен в ' + s.players[bounceTargets[0]].name + '.');
          damage(s, bounceTargets[0], reflectDmg, events, { attacker: actor.idx, directed: true });
        }
        break;
      }

      case 'scanMark': {
        for (var smk = 0; smk < targets.length; smk++) {
          var smkT = s.players[targets[smk]];
          smkT.scanOwner = actor.idx;
          smkT.scanDelay = 1;
          smkT.scanBonusUsed = false;
          events.push(smkT.name + ': аналитический скан (наложил ' + actor.name + ').');
        }
        break;
      }

      case 'cancelLast': {
        var cancelSrc = ctx && ctx.target !== undefined && ctx.target !== null ? ctx.target : null;
        var cancelRec = hitRecordOf(actor.lastHitBy && cancelSrc !== null ? actor.lastHitBy[cancelSrc] : null);
        var cancelAmt = hitTotalOf(cancelRec);
        if (!cancelRec || cancelAmt <= 0 || cancelSrc === null) {
          events.push(actor.name + ' нечего отменять.');
          break;
        }
        delete actor.lastHitBy[cancelSrc];
        if (actor.lastAttacker === cancelSrc) { actor.lastDamage = 0; actor.lastAttacker = null; }
        var cancelBack = restoreCancelledHit(actor, cancelRec);
        if (cancelBack.healed > 0) events.push(actor.name + ' возвращает ' + cancelBack.healed + ' здоровья за последний урон.');
        if (cancelBack.shield > 0) events.push(actor.name + ' восстанавливает ' + cancelBack.shield + ' щита' + (cancelBack.card ? ' и возвращает карту щита' : '') + '.');
        break;
      }

      case 'mutate': {
        var mutList = targets.length ? targets : [actor.idx];
        for (var mu = 0; mu < mutList.length; mu++) {
          var mutT = s.players[mutList[mu]];
          mutT.mutated = true;
          mutT.mutateOwner = actor.idx;
          events.push('Мутация: ' + mutT.name + ' наносит и получает на 2 меньше до конца круга.');
        }
        break;
      }

      case 'smoke': {
        actor.smoke = true;
        events.push('Дымовая шашка: ' + actor.name + ' нельзя ударить обычной атакой и способностями до его следующего хода.');
        break;
      }

      case 'mark':
        for (var mk = 0; mk < targets.length; mk++) {
          var markedP = s.players[targets[mk]];
          markedP.marked = op.heal;
          markedP.markOwner = actor.idx;
          markedP.markDelay = 1;
          events.push('Метка контракта на ' + markedP.acc + ': урон по ней лечит на ' + op.heal + '.');
        }
        break;

      case 'auditMark':
        for (var am = 0; am < targets.length; am++) {
          var auditP = s.players[targets[am]];
          auditP.auditBonus = op.n || 2;
          auditP.auditOwner = actor.idx;
          auditP.auditDelay = 1;
          events.push('Аудит: ' + auditP.name + ' получает от ' + actor.gen + ' на ' + (op.n || 2) + ' больше урона.');
        }
        break;

      case 'stealEnergy': {
        for (var se = 0; se < targets.length; se++) {
          var seTarget = s.players[targets[se]];
          var seAmount = Math.min(seTarget.mana, op.n || 1);
          if (seAmount <= 0) continue;
          seTarget.mana -= seAmount;
          actor.mana = Math.min(actor.maxMana, actor.mana + seAmount);
          events.push(actor.name + ' забирает ' + seAmount + ' энергии у ' + seTarget.gen + '.');
        }
        break;
      }

      case 'stealMental': {
        for (var sm = 0; sm < targets.length; sm++) {
          var smTarget = s.players[targets[sm]];
          var smAmount = Math.min(smTarget.mental, op.n || 1);
          if (smAmount <= 0) continue;
          smTarget.mental -= smAmount;
          actor.mental = Math.min(actor.maxMental, actor.mental + smAmount);
          events.push(actor.name + ' забирает ' + smAmount + ' менталки у ' + smTarget.gen + '.');
        }
        break;
      }

      case 'tax':
        for (var tx = 0; tx < targets.length; tx++) s.players[targets[tx]].tax = 1;
        events.push('Цель платит больше до вашего следующего хода.');
        break;

      case 'taunt': {
        var tauntBonus = useBuff();
        var tauntDmg = (op.n || 3) + tauntBonus;
        for (var tt = 0; tt < targets.length; tt++) {
          var taunted = s.players[targets[tt]];
          taunted.forceAttack = actor.idx;
          taunted.tauntDamage = tauntDmg;
          taunted.tauntFrom = actor.idx;
          taunted.weakened = Math.max(taunted.weakened || 0, 2);
          taunted.weakenTurns = Math.max(taunted.weakenTurns || 0, 1);
          events.push(taunted.name + ' обязан ударить ' + actor.acc + ' обычной атакой: урон снижен на 2 до конца хода, а во время удара он получит ' + tauntDmg + ' урона.');
        }
        break;
      }

      case 'puppet':
        var victim = (ctx.victim !== undefined && ctx.victim !== null)
          ? ctx.victim
          : pickWeakest(s, actor.idx, targets[0]);
        if (victim !== null) {
          events.push(s.players[targets[0]].name + ' бьёт ' + s.players[victim].name + '.');
          damage(s, victim, s.players[targets[0]].dmg + (op.bonus || 0), events, { attacker: targets[0], directed: true });
        }
        break;

      case 'forceAttack':
        for (var fa = 0; fa < targets.length; fa++) s.players[targets[fa]].forceAttack = -1;
        events.push('Цель обязана атаковать соседа.');
        break;

      case 'forbidExpensive':
        s.forbidExpensive = op.n;
        s.forbidOwner = actor.idx;
        events.push('Дорогие карты запрещены до вашего следующего хода.');
        break;

      case 'forbidBig':
        s.forbidAbilityMin = op.abilityMin || 0;
        s.forbidArtifactMin = op.artifactMin || 0;
        s.forbidOwner = actor.idx;
        events.push('Запрет: способности от ' + s.forbidAbilityMin + ', артефакты от ' + s.forbidArtifactMin + '.');
        break;

      case 'massControl': {
        var controlled = [];
        for (var mc = 0; mc < s.players.length; mc++) {
          if (s.players[mc].alive && mc !== actor.idx) controlled.push(mc);
        }

        if (!controlled.length) {
          events.push('Подчинять некого.');
          break;
        }

        events.push(actor.name + ' подчиняет: ' + controlled.map(function (i) { return s.players[i].name; }).join(', ') + '.');

        if (s.humanIdx === actor.idx) {
          s.pendingPsyhoz = { actor: actor.idx, remaining: controlled, total: controlled.length };
          break;
        }

        /* бот разбирает очередь сам */
        for (var cq = 0; cq < controlled.length; cq++) {
          var botVictim = s.players[controlled[cq]];
          if (!botVictim.alive) continue;
          var botTarget = psyhozTarget(s, controlled[cq], actor.idx);
          var botAb = null;
          var botVal = 0;
          for (var ba = 0; ba < botVictim.abilities.length; ba++) {
            var cand = botVictim.abilities[ba];
            if (cand.modes) continue;
            var val = 0;
            (cand.ops || []).forEach(function (o) {
              if (o.t === 'dmg' && o.who !== 'self') val += o.n || 0;
              if (o.t === 'dmgMissingMental' || o.t === 'dmgDiff') val += o.max || 5;
              if (o.t === 'shieldBreaker') val += o.plain || 4;
            });
            if (val > botVal) { botVal = val; botAb = cand; }
          }

          if (botAb) {
            var botIdx = botVictim.abilities.indexOf(botAb);
            botVictim.abilities.splice(botIdx, 1);
            pileAfterUse(s, botVictim, botAb, events);
            events.push('Психоз: ' + botVictim.name + ' бьёт способностью «' + botAb.name + '».');
            applyOps(s, botVictim, botAb.ops, { target: botTarget }, events);
          } else {
            events.push('Психоз: ' + botVictim.name + ' бьёт обычной атакой на ' + (botVictim.dmg + 1) + '.');
            damage(s, botTarget, botVictim.dmg + 1, events, { attacker: botVictim.idx, directed: true });
          }
        }
        break;
      }

      case 'discardIfEmpty': {
        for (var die = 0; die < targets.length; die++) {
          var dieT = s.players[targets[die]];
          if (dieT.mental > 0 || dieT.mana > 0) continue;
          var dieDropped = [];
          for (var dd = 0; dd < (op.n || 2); dd++) {
            if (!dieT.hand.length) break;
            var dIdx = Math.floor(rand(s) * dieT.hand.length);
            var dCard = dieT.hand.splice(dIdx, 1)[0];
            dieDropped.push(artifactById(dCard).name);
            pileArtifact(s, dCard);
          }
          if (dieDropped.length) {
            events.push(dieT.name + ' без менталки и энергии сбрасывает артефакты: ' + dieDropped.join(', ') + '.');
          }
        }
        break;
      }

      case 'taxAll': {
        for (var ta = 0; ta < s.players.length; ta++) {
          var tp2 = s.players[ta];
          if (!tp2.alive || ta === actor.idx) continue;
          tp2.weakened = Math.max(tp2.weakened || 0, 1);
          tp2.tax = 1;
        }
        events.push('Все платят больше и бьют слабее.');
        break;
      }

      case 'magBuff': {
        actor.buffAll = op.n || 1;
        actor.buffTurns = op.turns || 1;
        events.push(actor.name + ' усиливает свой урон на ' + (op.n || 1) + ' на ' + (op.turns || 1) + ' хода.');
        break;
      }

      case 'discardHalfArtifacts':
        for (var dha = 0; dha < targets.length; dha++) {
          var tdha = s.players[targets[dha]];
          if (!tdha.hand.length) {
            events.push(tdha.name + ': артефактов нет.');
            continue;
          }
          var halfCount = Math.ceil(tdha.hand.length / 2);
          if (halfCount < 1) halfCount = 1;
          var droppedHalf = 0;
          for (var dh = 0; dh < halfCount && tdha.hand.length; dh++) {
            pileArtifact(s, tdha.hand.pop());
            droppedHalf++;
          }
          events.push(tdha.name + ' сбрасывает ' + droppedHalf + ' артефактов.');
        }
        break;

      case 'discardAllArtifacts':
        for (var dla = 0; dla < targets.length; dla++) {
          var tdla = s.players[targets[dla]];
          while (tdla.hand.length) pileArtifact(s, tdla.hand.pop());
          events.push(tdla.name + ' сбрасывает все артефакты.');
        }
        break;

      case 'attackNeighbor':
        for (var anb = 0; anb < targets.length; anb++) {
          var tanb = s.players[targets[anb]];
          /* обязан ударить любого своего соседа, кроме Люси */
          tanb.forceAttack = -1;
          tanb.forceNot = actor.idx;
          events.push(tanb.name + ' на своём ходу обязан атаковать соседа, но не ' + actor.name + '.');
        }
        break;

      case 'look': {
        for (var lo = 0; lo < targets.length; lo++) {
          var lt = s.players[targets[lo]];
          var artNames = lt.hand.map(function (id) { return artifactById(id).name; });
          var abNames = lt.abilities.map(function (a) { return a.name; });
          events.push(actor.name + ' смотрит карты ' + lt.gen + '. Артефакты: ' +
            (artNames.length ? artNames.join(', ') : '—') + '. Способности: ' +
            (abNames.length ? abNames.join(', ') : '—') + '.');
        }
        break;
      }

      case 'chooseFromDeck': {
        var takeCountCD = op.take || 1;
        var lookCountCD = op.n || 3;

        if (!s.deck.length) reshuffleDeck(s, events);
        var topCards = s.deck.slice(0, lookCountCD);

        if (!topCards.length) {
          events.push(actor.name + ': колода пуста.');
          break;
        }

        if (s.humanIdx === actor.idx) {
          s.pendingDeck = { actor: actor.idx, cards: topCards, take: takeCountCD, chosen: 0, name: op.cardName || 'выбор из колоды' };
          events.push(actor.name + ' смотрит верх колоды: ' +
            topCards.map(function (id) { return artifactById(id).name; }).join(', ') + '.');
          break;
        }

        /* бот берёт несколько самых дорогих карт, остальные остаются в колоде */
        var takenNames = [];
        for (var cdT = 0; cdT < takeCountCD; cdT++) {
          if (!s.deck.length) break;
          var bestCD = 0;
          for (var cdI = 1; cdI < s.deck.length && cdI < topCards.length; cdI++) {
            if (artifactById(s.deck[cdI]).cost > artifactById(s.deck[bestCD]).cost) bestCD = cdI;
          }
          var takenCD = s.deck.splice(bestCD, 1)[0];
          actor.hand.push(takenCD);
          takenNames.push(artifactById(takenCD).name);
        }
        if (takenNames.length) {
          events.push(actor.name + ' смотрит верх колоды и берёт ' + takenNames.join(', ') + ', остальные возвращаются в колоду.');
        } else {
          events.push(actor.name + ' смотрит верх колоды, но брать нечего.');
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
        break;

      case 'noAttackSelf':
      case 'ifNone':
        break;

      default:
        break;
    }
  }

  if (buffUsed) {
    events.push('Прибавка к урону: +' + actionBuff + '.');
    actor.buff = 0;
  }
}

function resolveTargets(s, actor, op, ctx) {
  var who = op.who || 'self';
  if (who === 'self') return [actor.idx];
  if (who === 'target') return ctx.target !== null && ctx.target !== undefined ? [ctx.target] : [];
  if (who === 'others') {
    var out = [];
    for (var i = 0; i < s.players.length; i++) if (i !== actor.idx && s.players[i].alive) out.push(i);
    return out;
  }
  if (who === 'othersNotTarget') {
    var rest = [];
    for (var j = 0; j < s.players.length; j++) {
      if (j === actor.idx || !s.players[j].alive) continue;
      if (ctx.target !== null && ctx.target !== undefined && j === ctx.target) continue;
      rest.push(j);
    }
    return rest;
  }

  if (who === 'neighbors') return neighbors(s, actor.idx);
  return [];
}

/* кого бьёт подчинённый: слабейший, кроме него и Эт'Коры; если некого — себя */
/* запрет ловушки: цель не может вредить её владельцу ни атакой, ни картой */
function trapBlocksTarget(s, p, picks) {
  if (p.noTargetIdx === null || p.noTargetIdx === undefined) return null;

  var forbidden = p.noTargetIdx;

  if (picks.target === forbidden) {
    return { ok: false, text: 'Гравитационная ловушка: наносить урон ' + s.players[forbidden].dat + ' нельзя.' };
  }

  /* массовые карты тоже задевают владельца */
  var isArtifact = picks.ability === undefined;
  var def = null;

  if (isArtifact) {
    if (picks.artifact === undefined) return null;
    def = artifactById(p.hand[Number(picks.artifact)]);
  } else {
    def = p.abilities[Number(picks.ability)];
  }
  if (!def) return null;

  if (def.modes) {
    if (picks.mode === undefined || picks.mode === null) return null;
    def = def.modes[picks.mode];
    if (!def) return null;
  }

  var ops = def.ops || [];
  var hitsEveryone = ops.some(function (o) {
    return o.t === 'dmg' && (o.who === 'others' || o.who === 'all' || o.who === 'neighbors');
  });

  if (hitsEveryone) {
    return { ok: false, text: 'Гравитационная ловушка: это заденет ' + s.players[forbidden].acc + ', а наносить ему урон нельзя.' };
  }

  return null;
}

function psyhozTarget(s, victimIdx, actorIdx) {
  var best = -1;
  var bestHp = Infinity;
  for (var i = 0; i < s.players.length; i++) {
    if (!s.players[i].alive) continue;
    if (i === victimIdx || i === actorIdx) continue;
    if (s.players[i].hp < bestHp) { bestHp = s.players[i].hp; best = i; }
  }
  return best >= 0 ? best : victimIdx;
}

function pickWeakest(s, excludeIdx, excludeIdx2) {
  var alive = [];
  for (var i = 0; i < s.players.length; i++) {
    if (i === excludeIdx || i === excludeIdx2 || !s.players[i].alive) continue;
    alive.push(i);
  }
  if (!alive.length) return null;

  /* мягкий режим для игры против живого человека: иногда бот бьёт случайного,
     иначе трое сваливаются на одного и человек не успевает ходить */
  if (s.fairBots && alive.length > 1 && rand(s) < 0.5) {
    return alive[Math.floor(rand(s) * alive.length)];
  }

  var best = alive[0];
  for (var j = 1; j < alive.length; j++) {
    if (s.players[alive[j]].hp < s.players[best].hp) best = alive[j];
  }
  return best;
}

/* Пока свежий пул не пуст, сыгранное идёт в старый сброс.
   Когда пул опустел, сыгранное идёт в новый сброс, из которого брать нельзя. */
function shieldCardsFull(p) {
  var maxCards = p.charId === 'heil' ? 2 : 1;
  return p.shield > 0 && p.shieldCards.length >= maxCards;
}

/* когда щит упал до нуля, снимаем его карты и связанные эффекты */
function clearShieldIfBroken(s, t, events, attackerIdx) {
  if (!t || t.shield > 0) return;
  if (t.shieldCards.length) {
    t.shieldCards = [];
    events.push('Щит ' + t.gen + ' разрушен, карта уходит в сброс.');
  }
  t.retal = 0;
  if (t.reduceFromShield) {
    t.reduce = 0;
    t.reduceTurns = 0;
    t.reduceFromShield = false;
    events.push('Снижение урона от щита закончилось.');
  }
  if (t.shieldAllPunish) {
    for (var sp = 0; sp < s.players.length; sp++) {
      var psp = s.players[sp];
      if (!psp.alive) continue;
      psp.mana = Math.max(0, psp.mana - t.shieldAllPunish);
    }
    events.push('Щит разрушен: все теряют по ' + t.shieldAllPunish + ' энергии.');
    t.shieldAllPunish = 0;
  }
  if (t.shieldPunish && attackerIdx !== undefined) {
    s.players[attackerIdx].mana = Math.max(0, s.players[attackerIdx].mana - t.shieldPunish);
    events.push('Щит разрушен: ' + s.players[attackerIdx].name + ' теряет ' + t.shieldPunish + ' энергии.');
    t.shieldPunish = 0;
  }
}

function hasShieldOp(card) {
  var lists = [];
  if (card && card.ops) lists.push(card.ops);
  if (card && card.modes) for (var mi = 0; mi < card.modes.length; mi++) lists.push(card.modes[mi].ops || []);
  for (var li = 0; li < lists.length; li++) {
    for (var oi = 0; oi < lists[li].length; oi++) {
      if (lists[li][oi].t === 'shield') return true;
    }
  }
  return false;
}

/* Прибавка к урону одноразовая: забираем её и говорим об этом. */
function takeBuff(actor, events) {
  if (!actor.buff || actor.buff <= 0) return 0;
  var value = actor.buff;
  actor.buff = 0;
  events.push('Прибавка к урону: +' + value + '.');
  return value;
}

/* когда в новом сбросе собраны все способности персонажа, они возвращаются в старый сброс */
function moveNewDiscardToOld(p, events) {
  var ch = charById(p.charId);
  var total = ch && ch.abilities ? ch.abilities.length : 8;
  if (p.newDiscard.length >= total && total > 0) {
    var moved = p.newDiscard.length;
    while (p.newDiscard.length) p.oldDiscard.push(p.newDiscard.shift());
    events.push(p.name + ': в новом сбросе собраны все ' + moved + ' способностей — они перешли в старый сброс.');
  }
}

function pileAfterUse(s, p, ab, events) {
  /* сворованная карта уходит в сброс тому, у кого её взяли */
  if (ab && ab.stolenFrom) {
    for (var i = 0; i < s.players.length; i++) {
      if (s.players[i].name === ab.stolenFrom) {
        var owner = s.players[i];
        var clean = Object.assign({}, ab);
        delete clean.stolen;
        delete clean.stolenFrom;
        if (owner.pool.length > 0) owner.oldDiscard.push(clean);
        else owner.newDiscard.push(clean);
        moveNewDiscardToOld(owner, events);
        return;
      }
    }
  }
  if (p.pool.length > 0) p.oldDiscard.push(ab);
  else p.newDiscard.push(ab);
  moveNewDiscardToOld(p, events);
}

function pileArtifact(s, id) {
  if (s.recycling) s.newDiscard.push(id);
  else s.oldDiscard.push(id);
}

/* Колода добирается сначала из старого сброса, потом из нового. */
function reshuffleDeck(s, events) {
  if (s.oldDiscard.length) {
    s.deck = shuffle(s, s.oldDiscard);
    s.oldDiscard = [];
    s.recycling = true;
    events.push('Старый сброс артефактов перемешан в колоду.');
    return;
  }
  if (s.newDiscard.length) {
    s.deck = shuffle(s, s.newDiscard);
    s.newDiscard = [];
    s.recycling = false;
    events.push('Новый сброс артефактов перемешан в колоду.');
    return;
  }
  events.push('Артефактов больше нет.');
}

/* ---------- шаги выбора ---------- */

function needsTarget(def) {
  if (def.target) return true;
  if (def.ops) for (var i = 0; i < def.ops.length; i++) if (def.ops[i].who === 'target') return true;
  return false;
}

function nextStep(s, actionId, picks) {
  var p = me(s);
  if (actionId === 'ability') {
    if (picks.ability === undefined || picks.ability === null) {
      return { kind: 'ability', question: 'Какую способность?', options: abilityOptions(s, p) };
    }
    var ab = p.abilities[picks.ability];
    if (!ab) return null;
    var def = ab;
    if (ab.modes) {
      if (picks.mode === undefined || picks.mode === null) {
        return {
          kind: 'mode',
          question: 'Какой вариант?',
          options: ab.modes.map(function (m, i) {
            return { index: i, label: m.label + ' — ' + m.cost + ' энергии' };
          })
        };
      }
      def = ab.modes[picks.mode];
    }
    if (needsTarget(def) && (picks.target === undefined || picks.target === null)) {
      return { kind: 'player', question: 'На кого?', options: playerTargets(s, p) };
    }
    return null;
  }
  if (actionId === 'useArtifact') {
    if (!p.hand.length) return null;
    if (picks.artifact === undefined || picks.artifact === null) {
      return {
        kind: 'artifact',
        question: 'Какой артефакт?',
        options: p.hand.map(function (id, i) {
          var a = artifactById(id);
          return { index: i, label: a.name + ' — ' + a.cost };
        })
      };
    }
    var art = artifactById(p.hand[picks.artifact]);
    if (needsTarget(art) && (picks.target === undefined || picks.target === null)) {
      return { kind: 'player', question: 'На кого?', options: playerTargets(s, p) };
    }
    return null;
  }
  if (actionId === 'exchange') {
    if (!p.hand.length) return null;
    if (picks.artifact === undefined || picks.artifact === null) {
      return {
        kind: 'artifact',
        question: 'Какой артефакт обменять?',
        options: p.hand.map(function (id, i) {
          var a = artifactById(id);
          return { index: i, label: a.name + ' — обмен ' + a.trade };
        })
      };
    }
    var canRestore = nextExchangeCard(p) !== null && nativeHandCount(p) < p.handLimit;
    if (canRestore && (picks.mode === undefined || picks.mode === null)) {
      return {
        kind: 'mode',
        question: 'На что обменять?',
        options: [
          { index: 0, label: 'на энергию' },
          { index: 1, label: 'на возврат сброшенной способности' }
        ]
      };
    }
    return null;
  }
  if (actionId === 'attack') {
    if (picks.target === undefined || picks.target === null) {
      var nb = neighbors(s, p.idx);
      return {
        kind: 'player',
        question: 'Кого бить?',
        options: nb.map(function (i) { return { index: i, label: s.players[i].name }; })
      };
    }
  }
  return null;
}

/* ---------- действия ---------- */

function hasAoeDamageOps(ops) {
  var damageTypes = { dmg: 1, dmgNoEnergy: 1, dmgMissing: 1, dmgDiff: 1, dmgBonusArtifacts: 1, drainHp: 1, shieldBreaker: 1 };
  for (var ha = 0; ha < (ops || []).length; ha++) {
    var ho = ops[ha];
    if (damageTypes[ho.t] && (ho.who === 'others' || ho.who === 'neighbors' || ho.who === 'othersNotTarget')) return true;
  }
  return false;
}

function scanActionTarget(p, actionId, picks) {
  if (actionId === 'attack' || actionId === 'trade') {
    return picks.target !== undefined && picks.target !== null ? Number(picks.target) : null;
  }
  if (actionId === 'ability') {
    var ab = p.abilities[Number(picks.ability)];
    if (!ab) return null;
    return picks.target !== undefined && picks.target !== null ? Number(picks.target) : null;
  }
  if (actionId === 'useArtifact') {
    var art = artifactById(p.hand[Number(picks.artifact)]);
    if (!art) return null;
    return picks.target !== undefined && picks.target !== null ? Number(picks.target) : null;
  }
  return null;
}

function apply(s, actionId, picks) {
  picks = picks || {};
  var p = me(s);
  var events = [];
  var freeAction = false;

  if (s.phase === 'over') return { ok: false, text: 'Партия окончена.' };

  if (s.pendingSkip && actionId !== 'releaseSkip') {
    return { ok: false, text: 'Сначала решите, играть ли карту против пропуска.' };
  }

  if (s.pendingDeck && actionId !== 'deckChoice') {
    return { ok: false, text: 'Сначала выберите артефакт из верхних карт колоды.' };
  }

  if (s.pendingDiscard && actionId !== 'castChoice') {
    return { ok: false, text: 'Сначала выберите артефакт для сброса.' };
  }

  if (s.pendingAbility && actionId !== 'abilityChoice') {
    return { ok: false, text: 'Сначала выберите способности.' };
  }

  if (s.pendingPsyhoz && actionId !== 'psyhoz') {
    return { ok: false, text: 'Сначала разберите подчинённых.' };
  }

  if (s.pendingPyanaya && actionId !== 'pyanayaTarget') {
    return { ok: false, text: 'Сначала выберите, кому направить урон.' };
  }

  if (actionId === 'antiChoice') {
    if (!p.antiChoicePending) return { ok: false, text: 'Сейчас нечего выбирать.' };
    var antiPick = Number(picks.choice);
    if (antiPick === 0) {
      p.antiDamage = 2;
      events.push(p.name + ' выбирает анти-бутерброд: +2 к урону на этот ход.');
    } else if (antiPick === 1) {
      p.reduce = Math.max(p.reduce || 0, 2);
      p.reduceTurns = Math.max(p.reduceTurns || 0, 1);
      events.push(p.name + ' выбирает анти-бутерброд: получаемый урон меньше на 2 до следующего хода.');
    } else if (antiPick === 2) {
      p.antiArtifacts = true;
      events.push(p.name + ' выбирает анти-бутерброд: возьмёт 2 артефакта, артефакты дешевле на 2 менталки на этот ход.');
    } else {
      return { ok: false, text: 'Нет такого баффа.' };
    }
    p.antiChoicePending = false;
    s.events = events;
    return { ok: true, text: events.join(' ') };
  }

  if (p.antiChoicePending && actionId !== 'releaseSkip') {
    return { ok: false, text: 'Сначала выберите бафф анти-бутерброда.' };
  }

  /* рёв: единственное допустимое действие — удар по обидчику */
  if (p.tauntDamage > 0 && p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack >= 0) {
    var tauntOwnerP = s.players[p.forceAttack];
    var canReach = neighbors(s, p.idx).indexOf(p.forceAttack) >= 0;

    if (tauntOwnerP && tauntOwnerP.alive && canReach) {
      if (actionId !== 'attack') {
        return { ok: false, text: 'Под рёвом можно только ударить ' + tauntOwnerP.gen + '.' };
      }
    } else {
      p.tauntDamage = 0;
      p.tauntFrom = null;
      p.forceAttack = null;
      events.push('Рёв снят: дотянуться до обидчика нельзя.');
    }
  }

  if (s.pendingChoice && actionId !== 'targetChoice') {
    return { ok: false, text: 'Сначала цель выбирает, отдать ресурсы или получить урон.' };
  }
  if (s.phase !== 'main') return { ok: false, text: 'Сейчас не ваш ход.' };

  var scanActionTargetIdx = scanActionTarget(p, actionId, picks);
  var scanAoeNow = false;
  if (actionId === 'ability') {
    var scanAbAoe = p.abilities[Number(picks.ability)];
    if (scanAbAoe) {
      var scanDefAoe = scanAbAoe;
      if (scanAbAoe.modes) scanDefAoe = scanAbAoe.modes[picks.mode];
      if (scanDefAoe) scanAoeNow = hasAoeDamageOps(scanDefAoe.ops || []);
    }
  } else if (actionId === 'useArtifact') {
    var scanArtAoe = artifactById(p.hand[Number(picks.artifact)]);
    if (scanArtAoe) scanAoeNow = hasAoeDamageOps(scanArtAoe.ops || []);
  }
  var scanBonusAtStart = p.scanBonusTarget !== null && p.scanBonusTarget !== undefined ? p.scanBonusTarget : null;
  if (p.scanBonusTarget !== null && p.scanBonusTarget !== undefined) {
    var scanBonusP = s.players[p.scanBonusTarget];
    if (!scanBonusP || !scanBonusP.alive) {
      p.scanBonusTarget = null;
    } else if (s.humanIdx === p.idx && (actionId === 'attack' || actionId === 'ability' || actionId === 'useArtifact' || actionId === 'trade')) {
      var scanFreeAct = false;
      if (actionId === 'ability') {
        var scanAbB = p.abilities[Number(picks.ability)];
        if (scanAbB && scanAbB.freeAction) scanFreeAct = true;
      }
      if (actionId === 'useArtifact') {
        var scanArtB = artifactById(p.hand[Number(picks.artifact)]);
        if (scanArtB && scanArtB.freeAction) scanFreeAct = true;
      }
      if (!scanFreeAct && scanActionTargetIdx !== p.scanBonusTarget) {
        return { ok: false, text: 'Бонусное действие можно потратить только на отсканированную цель.' };
      }
    }
  }

  if (actionId === 'attack') {
    if (p.noAttack > 0) {
      var forcedTauntAttack = p.tauntDamage > 0 && p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack >= 0 &&
        picks.target !== undefined && picks.target !== null && Number(picks.target) === p.forceAttack;
      if (!forcedTauntAttack) return { ok: false, text: 'Обычная атака запрещена.' };
    }
    if (picks.steal) {
      if (p.charId !== 'zhulien') return { ok: false, text: 'Только Жюльен умеет красть вместо удара.' };
      var st = picks.target === undefined || picks.target === null ? null : s.players[picks.target];
      if (!st || !st.alive) return { ok: false, text: 'Нужна цель.' };
      if (!st.hand.length) return { ok: false, text: 'У цели нет артефактов.' };
      if (neighbors(s, p.idx).indexOf(picks.target) === -1) return { ok: false, text: 'Бить можно только соседа.' };
      events.push(p.name + ' атакует ' + st.acc + ' и крадёт артефакт.');
      var stolenCard = st.hand.splice(Math.floor(rand(s) * st.hand.length), 1)[0];
      p.hand.push(stolenCard);
      events.push(p.name + ' крадёт ' + artifactById(stolenCard).name + '.');
      damage(s, picks.target, 1, events, { attacker: p.idx, directed: true, sourceKind: 'attack' });
      s.events = events;
      endTurn(s, events);
      return { ok: true, text: events.join(' ') };
    }
    if (p.restrictArmed && p.restrictTarget !== null && picks.target === p.restrictTarget) {
      return { ok: false, text: 'Мирный договор: эту цель бить нельзя до конца хода.' };
    }

    if (p.noAttackAtArmed && p.noAttackAt !== null && p.noAttackAt !== undefined && picks.target === p.noAttackAt) {
      return { ok: false, text: 'Нельзя атаковать ' + s.players[p.noAttackAt].acc + ' до конца хода.' };
    }

    if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && picks.target === p.noTargetIdx) {
      return { ok: false, text: 'Гравитационная ловушка: наносить урон ' + s.players[p.noTargetIdx].dat + ' нельзя.' };
    }

    if (p.forceAttack !== null && p.forceAttack !== undefined) {
      if (picks.target === undefined || picks.target === null) {
        return { ok: true, text: 'Сначала выберите цель, которую требует принуждение.' };
      }
      if (p.forceAttack >= 0 && picks.target !== p.forceAttack) {
        return { ok: false, text: 'Вас обязали атаковать ' + s.players[p.forceAttack].name + '.' };
      }
      if (p.forceAttack === -1 && neighbors(s, p.idx).indexOf(picks.target) === -1) {
        return { ok: false, text: 'Вас обязали атаковать соседа.' };
      }
      if (p.forceNot !== null && picks.target === p.forceNot) {
        return { ok: false, text: 'Кликбейт: ' + s.players[p.forceNot].name + ' бить нельзя.' };
      }
    }
    var nb = neighbors(s, p.idx);
    if (!nb.length) return { ok: false, text: 'Соседей нет.' };
    var target = picks.target === undefined || picks.target === null ? nb[0] : picks.target;
    if (nb.indexOf(target) === -1) return { ok: false, text: 'Бить можно только соседа.' };
    var dmgVal = p.dmg + p.buff;
    if (p.charId === 'borya') {
      var missBA = Math.max(0, p.maxMana - p.mana);
      if (missBA >= 4) dmgVal += 2;
      else if (missBA >= 2) dmgVal += 1;
    }
    if (p.charId === 'grigori' && p.hand.length >= 3) dmgVal += 1;
    if (p.charId === 'grog' && p.hp <= 9) dmgVal += 1;
    if (p.weakened) dmgVal = Math.max(1, dmgVal - p.weakened);
    events.push(p.name + ' атакует ' + s.players[target].acc + '.');
    p.buff = 0;
    damage(s, target, dmgVal, events, { attacker: p.idx, directed: true, sourceKind: 'attack' });

    /* рёв: урон прилетает во время удара */
    if (p.tauntDamage > 0) {
      var tauntValue = p.tauntDamage;
      var tauntOwner = p.tauntFrom;
      p.tauntDamage = 0;
      p.tauntFrom = null;
      p.forceAttack = null;
      events.push('Рёв: ' + p.name + ' получает ' + tauntValue + ' урона за удар.');
      damage(s, p.idx, tauntValue, events, { attacker: tauntOwner === null ? undefined : tauntOwner });
    }
  } else if (actionId === 'ability') {
    var trapHit = trapBlocksTarget(s, p, picks);
    if (trapHit) return trapHit;

    var ab = p.abilities[picks.ability];
    if (!ab) return { ok: false, text: 'Нет такой способности.' };
    if (p.noAbilities > 0 && !((ab.ops || []).some(function (o) { return o.t === 'purge'; }))) {
      return { ok: false, text: 'Способности запрещены.' };
    }
    var def = ab;
    var cost = ab.cost;
    var byTarget = !!ab.byTarget && !!ab.modes;

    if (ab.modes && !byTarget) {
      if (picks.mode === undefined || picks.mode === null) return { ok: false, text: 'Не выбран вариант.' };
      def = ab.modes[picks.mode];
      if (!def) return { ok: false, text: 'Нет такого варианта.' };
      cost = def.cost;
    }
    if (ab.requireArtifacts && p.hand.length < ab.requireArtifacts) {
      return { ok: false, text: 'Нужно минимум ' + ab.requireArtifacts + ' артефакта в руке.' };
    }
    if (ab.undoLastReturn || ab.reflectLast || ab.cancelLast) {
      var hitAmt = hitTotalOf(p.lastHitBy && picks.target !== undefined && picks.target !== null ? p.lastHitBy[picks.target] : null);
      if (!(hitAmt > 0) || !s.players[picks.target] || !s.players[picks.target].alive) {
        return { ok: false, text: 'Этот игрок не наносил вам урона или уже выбыл.' };
      }
    }
    if ((def.ops || []).some(function (o) { return o.t === 'skip'; }) && p.skipGivenThisTurn) {
      return { ok: false, text: 'Пропуск хода уже наложен в этом ходу.' };
    }
    if (s.forbidExpensive && cost >= s.forbidExpensive) return { ok: false, text: 'Запретительный указ: карта слишком дорогая.' };
    if (s.forbidAbilityMin && cost >= s.forbidAbilityMin) return { ok: false, text: 'Способности такой стоимости запрещены.' };
    var totalCost = cost + (p.tax || 0);
    if (p.charId === 'hrom' && p.shield > 0) totalCost = Math.max(0, totalCost - 1);
    if (p.charId === 'etkora' && ab.stolen) totalCost = Math.max(0, totalCost - 1);
      if (p.mana < totalCost) return { ok: false, text: 'Не хватает энергии: нужно ' + totalCost + ', есть ' + p.mana + '.' };

    if (ab.choosePuppet && s.humanIdx === p.idx && (def.ops || []).some(function (o) { return o.t === 'puppet'; })) {
      var victimsForChoice = s.players.filter(function (q) {
        return q.alive && q.idx !== p.idx && q.idx !== picks.target;
      });
      if (victimsForChoice.length && !(picks.victim !== undefined && picks.victim !== null)) {
        return { ok: false, text: 'Выберите, кого бьёт цель.' };
      }
    }
    if (ab.needArtifacts && p.hand.length < ab.needArtifacts) {
      return { ok: false, text: 'Нужно артефактов в руке: ' + ab.needArtifacts + ', есть ' + p.hand.length + '.' };
    }
    if (hasShieldOp(def) && shieldCardsFull(p)) return { ok: false, text: 'Щит уже активен, новую карту щита ставить нельзя.' };
    var needT = needsTarget(def);
    if (needT && (picks.target === undefined || picks.target === null)) return { ok: false, text: 'Нужна цель.' };

    /* «цель бьёт любого»: если бить некого (дуэль), срабатывает второй вариант */
    var fallbackPuppet = false;
    var hasPuppet = (def.ops || []).some(function (o) { return o.t === 'puppet'; });
    if (hasPuppet) {
      var possibleVictims = s.players.filter(function (q) {
        return q.alive && q.idx !== p.idx && q.idx !== picks.target;
      });
      if (!possibleVictims.length && ab.modes && ab.modes.length > 1) {
        def = ab.modes[1];
        fallbackPuppet = true;
      }
    }
    if (selfDamageWouldKill(p, def.ops)) {
      return { ok: false, text: 'Нельзя применить: это убьёт вас.' };
    }

    p.mana -= totalCost;
    p.tax = 0;
    events.push(p.name + ' применяет «' + ab.name + '»' +
      (picks.target !== undefined && picks.target !== null ? ' на ' + s.players[picks.target].acc : '') +
      (ab.modes && !byTarget ? ' — ' + def.label : '') + '.');
    if (fallbackPuppet) events.push('Бить некого: срабатывает вариант с уроном и кражей.');

    if (ab.chooseDiscard && s.humanIdx === p.idx && p.hand.length > 1) {
      /* карта уже оплачена и убрана, осталось выбрать артефакт для сброса */
      var cdAt = p.abilities.indexOf(ab);
      if (cdAt >= 0) {
        p.abilities.splice(cdAt, 1);
        pileAfterUse(s, p, ab, events);
      }
      s.pendingDiscard = {
        actor: p.idx,
        target: needT ? picks.target : null,
        ops: def.ops,
        name: ab.name,
        excludeId: ab.id,
        take: ab.chooseDiscardCount || 1,
        chosenIndices: []
      };
      if (ab.freeAction) s.freeActionPending = p.idx;

      s.events = events;
      return { ok: true, text: events.join(' ') + ' Выберите артефакт для сброса.' };
    }

    if (ab.chooseTargetDiscard && s.humanIdx === p.idx && picks.target !== undefined && picks.target !== null) {
      var tgtPD = s.players[picks.target];
      if (tgtPD && tgtPD.hand.length > 1) {
        var pdAt = p.abilities.indexOf(ab);
        if (pdAt >= 0) {
          p.abilities.splice(pdAt, 1);
          pileAfterUse(s, p, ab, events);
        }
        s.pendingDiscard = {
          actor: p.idx,
          target: picks.target,
          ops: def.ops,
          name: ab.name,
          pickFrom: picks.target,
          excludeId: ab.id
        };
        if (ab.freeAction) s.freeActionPending = p.idx;
        s.events = events;
        return { ok: true, text: events.join(' ') + ' Выберите, какой артефакт сбросить у цели.' };
      }
    }

    var discardForChoice = null;
    var discardListBot = null;
    if (ab.chooseDiscard && p.hand.length > 1) {
      /* бот сбрасывает самые дешёвые карты */
      var botNeed = Math.min(ab.chooseDiscardCount || 1, p.hand.length);
      var dropPairs = [];
      for (var cdI = 0; cdI < p.hand.length; cdI++) {
        dropPairs.push({ i: cdI, cost: artifactById(p.hand[cdI]).cost });
      }
      dropPairs.sort(function (a, b) { return a.cost - b.cost; });
      if (botNeed > 1) {
        discardListBot = dropPairs.slice(0, botNeed).map(function (x) { return x.i; });
      } else {
        discardForChoice = dropPairs[0].i;
      }
    }

    if (byTarget) {
      /* карта уходит сразу, решение остаётся за целью */
      var btAt = p.abilities.indexOf(ab);
      if (btAt >= 0) {
        p.abilities.splice(btAt, 1);
        pileAfterUse(s, p, ab, events);
      }

      var tgtCard = s.players[picks.target];
      var choiceAvailable = ab.modes.map(function () { return true; });
      var giveMode = ab.modes.findIndex(function (m) {
        return (m.ops || []).some(function (o) { return o.t === 'stealMental' || (o.t === 'mental' && o.n < 0); });
      });
      if (giveMode >= 0) {
        choiceAvailable[giveMode] = tgtCard.mental >= 1 && tgtCard.hand.length > 0;
      }

      if (giveMode >= 0 && !choiceAvailable[giveMode]) {
        var forcedMode = ab.modes.findIndex(function (m, i) { return i !== giveMode && choiceAvailable[i]; });
        if (forcedMode >= 0) {
          events.push(tgtCard.name + ' не может отдать ресурсы: только шесть урона.');
          applyOps(s, p, ab.modes[forcedMode].ops, { target: picks.target }, events);
        }
      } else if (s.humanIdx === picks.target) {
        s.pendingChoice = { actor: p.idx, target: picks.target, modes: ab.modes, name: ab.name, available: choiceAvailable };
        s.events = events;
        return { ok: true, text: events.join(' ') + ' Цель решает: отдать ресурсы или получить шесть урона.' };
      } else {
        var botMode = pickTargetModeForBot(s, picks.target, ab.modes);
        events.push(s.players[picks.target].name + ' выбирает: ' + ab.modes[botMode].label + '.');
        applyOps(s, p, ab.modes[botMode].ops, { target: picks.target }, events);
      }
    } else {
      p._actingKind = 'ability';
      applyOps(s, p, def.ops, {
        target: needT ? picks.target : null,
        victim: picks.victim === undefined ? null : picks.victim,
        discardIndex: discardForChoice === null ? undefined : discardForChoice,
        discardIndices: discardListBot || undefined,
        sourceName: ab.name
      }, events);
      p._actingKind = null;
    }
    var usedAt = p.abilities.indexOf(ab);
    if (usedAt >= 0) {
      p.abilities.splice(usedAt, 1);
      pileAfterUse(s, p, ab, events);
    }

    if (s.pendingAbility && s.pendingAbility.actor === p.idx && !s.pendingAbility.excludeId) {
      s.pendingAbility.excludeId = ab.id;
    }

    if (ab.freeAction) {
      freeAction = true;
      if (s.pendingDiscard || s.pendingAbility || s.pendingDeck || s.pendingPyanaya) s.freeActionPending = p.idx;
    }
  } else if (actionId === 'useArtifact') {
    var trapHitArt = trapBlocksTarget(s, p, picks);
    if (trapHitArt) return trapHitArt;

    var cardId = p.hand[picks.artifact];
    if (!cardId) return { ok: false, text: 'Нет такого артефакта.' };
    if (p.noArtifacts > 0) return { ok: false, text: 'Артефакты запрещены.' };
    var art = artifactById(cardId);
    var payMental = art.world !== p.world ? art.cost : 0;
    if (s.freeArtifacts) payMental = 0;
    if (p.antiArtifacts) payMental = Math.max(0, payMental - 2);
    if (p.charId === 'omnis' && payMental > 0) payMental = Math.max(0, payMental - 1);
    if (p.charId === 'hrom' && p.shield > 0 && payMental > 0) payMental = Math.max(0, payMental - 1);
      if (s.forbidArtifactMin && art.cost >= s.forbidArtifactMin) return { ok: false, text: 'Артефакты такой цены запрещены.' };
    if ((art.ops || []).some(function (o) { return o.t === 'skip'; }) && p.skipGivenThisTurn) {
      return { ok: false, text: 'Пропуск хода уже наложен в этом ходу.' };
    }
    if (p.mental < payMental) return { ok: false, text: 'Не хватает менталки: нужно ' + payMental + '.' };
    if (hasShieldOp(art) && shieldCardsFull(p)) return { ok: false, text: 'Щит уже активен, новую карту щита ставить нельзя.' };
    var needTA = needsTarget(art);
    if (needTA && (picks.target === undefined || picks.target === null)) return { ok: false, text: 'Нужна цель.' };
    if (selfDamageWouldKill(p, art.ops)) {
      return { ok: false, text: 'Нельзя применить: это убьёт вас.' };
    }

    p.mental -= payMental;
    p.hand.splice(picks.artifact, 1);
    pileArtifact(s, cardId);
    events.push(p.name + ' применяет ' + art.name +
      (needTA && picks.target !== undefined && picks.target !== null ? ' на ' + s.players[picks.target].acc : '') + '.');
    p._actingKind = 'artifact';
    applyOps(s, p, art.ops, { target: needTA ? picks.target : null, sourceKind: 'artifact', sourceWorld: art.world, sourceName: art.name }, events);
    p._actingKind = null;
    if (p.comboMode) {
      if (cardId === 'altar') p.comboAltarUsed = true;
      if (cardId === 'neyrostim') p.comboNeuroUsed = true;
    }
    if (art.freeAction) freeAction = true;
    if (art.freeAction && (s.pendingDeck || s.pendingChoice || s.pendingDiscard || s.pendingAbility || s.pendingPsyhoz || s.pendingPyanaya)) s.freeActionPending = p.idx;
  } else if (actionId === 'trade') {
    if (p.charId !== 'mirai') return { ok: false, text: 'Только Мирай умеет меняться.' };
    if (p.passiveUsed.trade) return { ok: false, text: 'Раз за ход.' };
    var tp = picks.target === undefined || picks.target === null ? null : s.players[picks.target];
    if (!tp || !tp.alive || tp.idx === p.idx) return { ok: false, text: 'Нужен другой игрок.' };
    if (!tp.hand.length) return { ok: false, text: 'У цели нет артефактов.' };
    /* что взять у цели: если игрок не указал — киберпанк, иначе случайная карта */
    var takeIdx;
    if (picks.take !== undefined && picks.take !== null) {
      takeIdx = Number(picks.take);
      if (takeIdx < 0 || takeIdx >= tp.hand.length) return { ok: false, text: 'Такого артефакта у цели нет.' };
    } else {
      takeIdx = -1;
      for (var ci = 0; ci < tp.hand.length; ci++) {
        if (artifactById(tp.hand[ci]).world === 'cyber') { takeIdx = ci; break; }
      }
      if (takeIdx < 0) takeIdx = Math.floor(rand(s) * tp.hand.length);
    }

    var gotCard = tp.hand.splice(takeIdx, 1)[0];

    /* что отдать: если игрок не указал — первая карта в руке */
    var giveIdx = 0;
    if (picks.give !== undefined && picks.give !== null) {
      giveIdx = Number(picks.give);
      if (giveIdx < 0 || giveIdx >= p.hand.length) return { ok: false, text: 'Такого своего артефакта нет.' };
    }

    p.hand.push(gotCard);

    if (p.hand.length > 1) {
      var giveCard = p.hand.splice(giveIdx, 1)[0];
      tp.hand.push(giveCard);
      events.push(p.name + ' меняется: отдаёт ' + artifactById(giveCard).name + ' и берёт ' + artifactById(gotCard).name + '.');
    } else {
      events.push(p.name + ' забирает ' + artifactById(gotCard).name + '.');
    }
    p.passiveUsed.trade = true;
    s.events = events;
    return { ok: true, text: events.join(' ') };
  } else if (actionId === 'deckChoice') {
    if (!s.pendingDeck) return { ok: false, text: 'Сейчас нечего выбирать.' };

    var pdDeck = s.pendingDeck;
    s.pendingDeck = null;

    var pdIdx = Number(picks.card);
    if (isNaN(pdIdx) || pdIdx < 0 || pdIdx >= pdDeck.cards.length) {
      return { ok: false, text: 'Нет такой карты.' };
    }

    var chosenCD = s.deck.splice(pdIdx, 1)[0];
    p.hand.push(chosenCD);
    events.push(p.name + ' берёт ' + artifactById(chosenCD).name + '.');

    /* нужно взять ещё? показываем оставшиеся верхние карты */
    var takenCount = (pdDeck.chosen || 0) + 1;
    var remainingCD = s.deck.slice(0, pdDeck.cards.length - 1);
    if (takenCount < pdDeck.take && remainingCD.length > 0) {
      s.pendingDeck = {
        actor: pdDeck.actor,
        cards: remainingCD,
        take: pdDeck.take,
        chosen: takenCount,
        name: pdDeck.name
      };
    } else if (remainingCD.length > 0) {
      events.push('Остальные карты вернулись в колоду.');
    }
  } else if (actionId === 'castChoice') {
    if (!s.pendingDiscard) return { ok: false, text: 'Сейчас нечего выбирать.' };

    var pd = s.pendingDiscard;
    var pdActor = s.players[pd.actor];
    var pdIdx = Number(picks.artifact);
    var pdSource = pd.pickFrom !== undefined && pd.pickFrom !== null ? s.players[pd.pickFrom] : pdActor;

    if (isNaN(pdIdx) || pdIdx < 0 || pdIdx >= pdSource.hand.length) {
      return { ok: false, text: 'Нет такого артефакта.' };
    }

    var pdTake = pd.take || 1;

    if (pdTake > 1) {
      if (!pd.chosenIndices) pd.chosenIndices = [];
      if (pd.chosenIndices.indexOf(pdIdx) >= 0) return { ok: false, text: 'Этот артефакт уже выбран.' };
      pd.chosenIndices.push(pdIdx);
      events.push(pdActor.name + ' выбрал ' + artifactById(pdSource.hand[pdIdx]).name + ' для сброса.');

      if (pd.chosenIndices.length < pdTake) {
        s.events = events;
        return { ok: true, text: events.join(' ') };
      }

      s.pendingDiscard = null;
      applyOps(s, pdActor, pd.ops, { target: pd.target, discardIndices: pd.chosenIndices }, events);
    } else if (pd.pickFrom !== undefined && pd.pickFrom !== null) {
      var chosenT = pdSource.hand.splice(pdIdx, 1)[0];
      pileArtifact(s, chosenT);
      events.push(pdSource.name + ' сбрасывает ' + artifactById(chosenT).name + '.');
      s.pendingDiscard = null;
      applyOps(s, pdActor, pd.ops, { target: pd.target, skipDiscardArtifact: true }, events);
    } else {
      s.pendingDiscard = null;
      applyOps(s, pdActor, pd.ops, { target: pd.target, discardIndex: pdIdx }, events);
    }

    if (s.pendingAbility && !s.pendingAbility.excludeId) {
      s.pendingAbility.excludeId = pd.excludeId || null;
    }
  } else if (actionId === 'psyhoz') {
    if (!s.pendingPsyhoz) return { ok: false, text: 'Сейчас никто не подчинён.' };

    var pp = s.pendingPsyhoz;
    var vicIdx = Number(picks.victim);
    if (pp.remaining.indexOf(vicIdx) < 0) return { ok: false, text: 'Этот игрок уже сходил или не подчинён.' };

    var vic = s.players[vicIdx];
    if (!vic || !vic.alive) return { ok: false, text: 'Этот игрок уже выбыл.' };

    var psyTarget = psyhozTarget(s, vicIdx, pp.actor);

    if (picks.ability === undefined || picks.ability === null) {
      events.push('Психоз: ' + vic.name + ' бьёт обычной атакой на ' + (vic.dmg + 1) + '.');
      damage(s, psyTarget, vic.dmg + 1, events, { attacker: vicIdx, directed: true });
    } else {
      var abIdx = Number(picks.ability);
      var ab = vic.abilities[abIdx];
      if (!ab) return { ok: false, text: 'Нет такой способности.' };
      vic.abilities.splice(abIdx, 1);
      pileAfterUse(s, vic, ab, events);
      events.push('Психоз: ' + vic.name + ' бьёт способностью «' + ab.name + '».');
      applyOps(s, vic, ab.ops || [], { target: psyTarget }, events);
    }

    pp.remaining.splice(pp.remaining.indexOf(vicIdx), 1);
    if (!pp.remaining.length) s.pendingPsyhoz = null;
  } else if (actionId === 'pyanayaTarget') {
    if (!s.pendingPyanaya) return { ok: false, text: 'Сейчас нечего выбирать.' };
    if (s.pendingPyanaya.actor !== p.idx) return { ok: false, text: 'Сейчас не ваш выбор.' };

    var pyState = s.pendingPyanaya;
    var pyTarget = Number(picks.target);
    if (pyState.candidates.indexOf(pyTarget) < 0) return { ok: false, text: 'Эту цель выбрать нельзя.' };
    s.pendingPyanaya = null;
    events.push('Пьяная траектория: урон ' + pyState.amount + ' направлен в ' + s.players[pyTarget].name + '.');
    damage(s, pyTarget, pyState.amount, events, { attacker: p.idx, directed: true });
  } else if (actionId === 'abilityChoice') {
    if (!s.pendingAbility) return { ok: false, text: 'Сейчас нечего выбирать.' };
    if (s.pendingAbility.actor !== p.idx) return { ok: false, text: 'Сейчас не ваш выбор.' };

    var pa = s.pendingAbility;
    var paCands = abilityCandidates(p, pa.excludeId);
    var chosenIdx = Number(picks.card);
    if (!paCands[chosenIdx]) return { ok: false, text: 'Нет такой способности.' };

    var paPick = paCands[chosenIdx];
    paPick.source.splice(paPick.index, 1);
    p.abilities.push(paPick.card);
    events.push(p.name + ' берёт «' + paPick.card.name + '» из ' + paPick.sourceName + '.');

    pa.chosen++;
    if (pa.chosen >= pa.take || nativeHandCount(p) >= p.handLimit || !abilityCandidates(p, pa.excludeId).length) {
      s.pendingAbility = null;
    }
  } else if (actionId === 'targetChoice') {
    if (!s.pendingChoice) return { ok: false, text: 'Сейчас нечего решать.' };

    var pc = s.pendingChoice;
    s.pendingChoice = null;

    var pcActor = s.players[pc.actor];
    var pcMode = pc.modes[picks.choice ? 1 : 0];
    if (!pcMode) return { ok: false, text: 'Нет такого варианта.' };

    events.push(pcActor.name + ': ' + s.players[pc.target].name + ' выбирает — ' + pcMode.label + '.');
    applyOps(s, pcActor, pcMode.ops, { target: pc.target }, events);
  } else if (actionId === 'releaseSkip') {
    if (!s.pendingSkip) return { ok: false, text: 'Сейчас нечего решать.' };
    if (s.pendingSkip.idx !== s.turn) return { ok: false, text: 'Сейчас не ваш ход.' };

    var pending = s.pendingSkip;
    s.pendingSkip = null;

    if (picks.use) {
      useSkipPurge(s, p, pending.choice, events);
      s.events = events;
      return { ok: true, text: events.join(' ') };
    }

    p.skipNext = 0;
    events.push(p.name + ' пропускает ход.');
    s.turn = nextAlive(s, s.turn);

    var nextAfterSkip = s.players[s.turn];
    nextAfterSkip.passiveUsed = {};
    nextAfterSkip.grantedThisAction = false;
    if (s.turn === 0) s.round++;

    s.events = events;
    return { ok: true, text: events.join(' ') };
  } else if (actionId === 'restore') {
    if (p.charId !== 'glyuk') return { ok: false, text: 'Только Глюк умеет это.' };
    if (nativeHandCount(p) > 0) return { ok: false, text: 'Рука не пуста.' };
    if (p.passiveUsed.restore) return { ok: false, text: 'Раз за ход.' };
    var got2 = 0;
    for (var r2 = 0; r2 < 2; r2++) {
      var card2 = null;
      if (p.pool.length) card2 = p.pool.pop();
      else if (p.oldDiscard.length) card2 = p.oldDiscard.pop();
      if (!card2) break;
      p.abilities.push(card2);
      got2++;
    }
    if (!got2) return { ok: false, text: 'Брать нечего.' };
    p.passiveUsed.restore = true;
    events.push(p.name + ' восстанавливает ' + got2 + ' способности без действия.');
    s.events = events;
    return { ok: true, text: events.join(' ') };
  } else if (actionId === 'take') {
    if (p.noTakeArtifacts > 0) return { ok: false, text: 'Санкции: брать артефакты из колоды нельзя до вашего следующего хода.' };
    if (p.tookArtifact) return { ok: false, text: 'Артефакт уже взят в этом ходу: можно только один.' };
    if (p.hand.length >= p.artifactLimit) return { ok: false, text: 'Рука артефактов полна: ' + p.artifactLimit + '.' };
    if (!s.deck.length) reshuffleDeck(s, events);
    var takeCount = p.antiArtifacts ? 2 : 1;
    var gotAny = 0;
    for (var tk = 0; tk < takeCount && p.hand.length < p.artifactLimit; tk++) {
      if (!s.deck.length) reshuffleDeck(s, events);
      if (!s.deck.length) break;
      p.hand.push(s.deck.shift());
      gotAny++;
    }
    if (!gotAny) return { ok: false, text: 'Колода пуста.' };
    p.tookArtifact = true;
    freeAction = true;
    events.push(p.name + ' берёт артефактов: ' + gotAny + ' и может ещё действовать.');
  } else if (actionId === 'exchange') {
    if (!p.hand.length) return { ok: false, text: 'Нечего обменивать.' };
    var idx = picks.artifact === undefined || picks.artifact === null ? 0 : picks.artifact;
    var exId = p.hand[idx];
    if (!exId) return { ok: false, text: 'Нет такого артефакта.' };
    var ex = artifactById(exId);

    if (p.charId === 'mag') {
      p.hand.splice(idx, 1);
      pileArtifact(s, exId);

      var beforeMana = p.mana;
      p.mana = Math.min(p.maxMana, p.mana + ex.trade);
      var gainedMana = p.mana - beforeMana;

      var magCard = '';
      if (nativeHandCount(p) < p.handLimit) {
        if (p.pool.length > 0) {
          var fromPool = p.pool.pop();
          p.abilities.push(fromPool);
          magCard = ' и берёт способность «' + fromPool.name + '» из свежего пула';
        } else if (p.oldDiscard.length > 0) {
          var fromOld = p.oldDiscard.pop();
          p.abilities.push(fromOld);
          magCard = ' и берёт способность «' + fromOld.name + '» сверху старого сброса';
        }
      }

      events.push(p.name + ' меняет ' + ex.name + ' на ' + gainedMana + ' энергии' + magCard + '.');
      s.events = events;
      return { ok: true, text: events.join(' ') };
    }

    var wantAbility = picks.mode === 1;

    if (wantAbility) {
      if (nativeHandCount(p) >= p.handLimit) {
        return { ok: false, text: 'Рука заполнена: сначала сыграйте способность, потом возвращайте.' };
      }
      var taken = null;
      var fromWhere = '';
      if (p.charId === 'mag') {
        /* маг выбирает лучшую карту из свежего пула, а когда пул пуст — любую из старого сброса */
        var poolBest = null;
        var poolIdx = -1;
        for (var pi = 0; pi < p.pool.length; pi++) {
          var pv = scoreOps(p.pool[pi].ops || [], s, p, pickWeakest(s, p.idx, -1)) / Math.max(1, p.pool[pi].cost);
          if (poolBest === null || pv > poolBest) { poolBest = pv; poolIdx = pi; }
        }
        if (poolIdx >= 0) {
          taken = p.pool.splice(poolIdx, 1)[0];
          fromWhere = 'из свежего пула по выбору';
        } else if (p.oldDiscard.length > 0) {
          var oldBest = -1;
          var oldIdx = 0;
          for (var oi = 0; oi < p.oldDiscard.length; oi++) {
            var ov = scoreOps(p.oldDiscard[oi].ops || [], s, p, pickWeakest(s, p.idx, -1)) / Math.max(1, p.oldDiscard[oi].cost);
            if (ov > oldBest) { oldBest = ov; oldIdx = oi; }
          }
          taken = p.oldDiscard.splice(oldIdx, 1)[0];
          fromWhere = 'из старого сброса по выбору';
        }
      } else if (p.pool.length > 0) {
        taken = p.pool.pop();
        fromWhere = 'из свежего пула';
      } else if (p.oldDiscard.length > 0) {
        taken = p.oldDiscard.pop();
        fromWhere = 'сверху старого сброса';
      }
      if (!taken) return { ok: false, text: 'Возвращать нечего: свежий пул и старый сброс пусты. Из нового сброса брать нельзя, пока не закончится старый.' };
      p.hand.splice(idx, 1);
      pileArtifact(s, exId);
      p.abilities.push(taken);
      if (p.charId === 'mag') {
        p.mana = Math.min(p.maxMana, p.mana + ex.trade);
        events.push(p.name + ' обменивает ' + ex.name + ' и получает «' + taken.name + '» ' + fromWhere + ', а также ' + ex.trade + ' энергии.');
      } else {
        events.push(p.name + ' обменивает ' + ex.name + ' и берёт «' + taken.name + '» ' + fromWhere + '.');
      }
      freeAction = true;
    } else {
      p.hand.splice(idx, 1);
      pileArtifact(s, exId);
      p.mana = Math.min(p.maxMana, p.mana + ex.trade);
      events.push(p.name + ' обменивает ' + ex.name + ' на энергию.');
      freeAction = true;
    }
  } else if (actionId === 'pass') {
    var beforePass = p.mental;
    p.mental = Math.min(p.maxMental, p.mental + 2);

    /* если в запасе ещё есть дополнительные действия, ход не перейдёт */
    var passKeepsTurn = p.extraActions > 1;
    if (passKeepsTurn) {
      events.push(p.name + ' тратит действие на пропуск и восстанавливает менталку: ' +
        beforePass + ' стало ' + p.mental + ' из ' + p.maxMental +
        '; осталось дополнительных действий: ' + (p.extraActions - 1) + '.');
    } else {
      events.push(p.name + ' пропускает ход и восстанавливает менталку: ' +
        beforePass + ' стало ' + p.mental + ' из ' + p.maxMental + '.');
    }
  } else {
    return { ok: false, text: 'Неизвестное действие.' };
  }

  /* если игрок погиб от собственной карты, оставшиеся действия и ход обнуляются */
  if (!p.alive) {
    if (s.pendingDeck && s.pendingDeck.actor === p.idx) s.pendingDeck = null;
    if (s.pendingChoice && s.pendingChoice.actor === p.idx) s.pendingChoice = null;
    if (s.pendingDiscard && s.pendingDiscard.actor === p.idx) s.pendingDiscard = null;
    if (s.pendingPsyhoz && s.pendingPsyhoz.actor === p.idx) s.pendingPsyhoz = null;
    if (s.pendingAbility && s.pendingAbility.actor === p.idx) s.pendingAbility = null;
    if (s.pendingPyanaya && s.pendingPyanaya.actor === p.idx) s.pendingPyanaya = null;
    if (s.pendingSkip && s.pendingSkip.idx === p.idx) s.pendingSkip = null;
    p.extraActions = 0;
    p.grantedThisAction = false;
    s.freeActionPending = null;
    s.events = events;
    checkWinner(s);
    if (s.phase === 'over') return { ok: true, text: events.join(' ') };
    endTurn(s, events);
    return { ok: true, text: events.join(' ') };
  }

  /* аналитический скан: аое-урон при наличии отсканированной цели даёт дополнительное действие по ней */
  if (p.alive && !freeAction && scanAoeNow) {
    var scanP = null;
    for (var scanI = 0; scanI < s.players.length; scanI++) {
      var scanQ = s.players[scanI];
      if (scanI !== p.idx && scanQ.alive && scanQ.scanOwner === p.idx && !scanQ.scanBonusUsed) { scanP = scanQ; break; }
    }
    if (scanP) {
      scanP.scanBonusUsed = true;
      p.extraActions += 1;
      p.grantedThisAction = true;
      p.scanBonusTarget = scanP.idx;
      events.push('Аналитический скан: ' + p.name + ' получает дополнительное действие по цели ' + scanP.name + '.');
    }
  }

  /* бонусное действие израсходовано */
  if (scanBonusAtStart !== null && !freeAction &&
      (actionId === 'attack' || actionId === 'ability' || actionId === 'useArtifact' || actionId === 'trade')) {
    p.scanBonusTarget = null;
  }

  /* если карта оставила выбор за игроком, ход не передаём */
  if ((s.pendingDeck && s.pendingDeck.actor === p.idx) ||
      (s.pendingChoice && s.pendingChoice.actor === p.idx) ||
      (s.pendingDiscard && s.pendingDiscard.actor === p.idx) ||
      (s.pendingPsyhoz && s.pendingPsyhoz.actor === p.idx) ||
      (s.pendingAbility && s.pendingAbility.actor === p.idx) ||
      (s.pendingPyanaya && s.pendingPyanaya.actor === p.idx)) {
    s.events = events;
    return { ok: true, text: events.join(' ') };
  }

  s.events = events;
  checkWinner(s);
  if (s.phase === 'over') return { ok: true, text: events.join(' ') };

  if (s.freeActionPending === p.idx) {
    s.freeActionPending = null;
    return { ok: true, text: events.join(' ') };
  }

  if (freeAction) return { ok: true, text: events.join(' ') };
  endTurn(s, events);
  return { ok: true, text: events.join(' ') };
}

/* сброс состояния, которое живёт один ход: вызывается на старте чьего-то хода */
function resetTurnStart(p) {
  p.passiveUsed = {};
  p.grantedThisAction = false;
  p.tookArtifact = false;
  p.skipGivenThisTurn = false;
  p.blockNext = 0;
  p.smoke = false;
  p.antiChain = [];
  p.antiDamage = 0;
  p.antiArtifacts = false;
  if (p.antiPending) {
    p.antiPending = false;
    p.antiChoicePending = true;
  }
  if (p.restrictTarget !== null) p.restrictArmed = true;
  if (p.noAttackAt !== null && p.noAttackAt !== undefined) p.noAttackAtArmed = true;
  if (p.reduceTurns > 0) {
    p.reduceTurns--;
    if (p.reduceTurns === 0) p.reduce = 0;
  }
}

function endTurn(s, events) {
  var p = me(s);
  s.freeActionPending = null;

  /* отложенный урон: если за ход не вылечились, дебаф бьёт в конце хода */
  if (p.dot > 0) {
    events.push('Отложенный урон по ' + p.dat + ' срабатывает.');
    damage(s, p.idx, p.dot, events, { pierce: true });
    p.dot = 0;
    checkWinner(s);
  }
  /* карта, которая выдала дополнительные действия, не тратит ни одно из них */
  if (p.grantedThisAction) {
    p.grantedThisAction = false;
    return;
  }

  if (p.extraActions > 0) {
    p.extraActions--;
    /* пока остались неистраченные действия — ход продолжается */
    if (p.extraActions > 0) return;
  }
  p.noAttack = 0;
  p.noAbilities = 0;
  p.noArtifacts = 0;
  p.noTakeArtifacts = 0;
  p.tax = 0;
  p.comboAltarUsed = false;
  p.comboNeuroUsed = false;
  if (p.weakenTurns > 0) {
    p.weakenTurns--;
    if (p.weakenTurns === 0) p.weakened = 0;
  } else {
    p.weakened = 0;
  }
  if (p.buffTurns > 0) {
    p.buffTurns--;
    if (p.buffTurns === 0) p.buffAll = 0;
  }
  p.forceAttack = null;
  p.forceNot = null;
  p.scanBonusTarget = null;
  p.antiDamage = 0;
  p.antiArtifacts = false;
  p.tauntDamage = 0;
  p.tauntFrom = null;
  /* запреты снимаются в начале следующего хода того, кто их поставил */

  var prevSeat = s.turn;
  s.turn = nextAlive(s, s.turn);
  if (s.turn <= prevSeat) s.round++;

  /* щит держится до разрушения, снижение урона живёт ограниченное число ходов */
  if (p.restrictArmed) {
    p.restrictArmed = false;
    p.restrictTarget = null;
  }
  if (p.noAttackAtArmed) {
    p.noAttackAtArmed = false;
    p.noAttackAt = null;
  }

  if (s.forbidOwner !== null && s.forbidOwner !== undefined && s.turn === s.forbidOwner) {
    s.forbidExpensive = 0;
    s.forbidAbilityMin = 0;
    s.forbidArtifactMin = 0;
    s.forbidOwner = null;
  }

  /* метки живут до конца следующего хода того, кто их поставил */
  for (var mi2 = 0; mi2 < s.players.length; mi2++) {
    var mq = s.players[mi2];
    if (mq.markOwner === p.idx) {
      if (mq.markDelay > 0) mq.markDelay--;
      else { mq.marked = 0; mq.markOwner = null; }
    }
    if (mq.auditOwner === p.idx) {
      if (mq.auditDelay > 0) mq.auditDelay--;
      else { mq.auditBonus = 0; mq.auditOwner = null; }
    }
    if (mq.scanOwner === p.idx) {
      if (mq.scanDelay > 0) mq.scanDelay--;
      else {
        mq.scanOwner = null;
        mq.scanBonusUsed = false;
        if (p.scanBonusTarget === mq.idx) p.scanBonusTarget = null;
      }
    }
  }

  for (var mu2 = 0; mu2 < s.players.length; mu2++) {
    if (s.players[mu2].mutated && s.players[mu2].mutateOwner === s.turn) {
      s.players[mu2].mutated = false;
      s.players[mu2].mutateOwner = null;
      events.push('Мутация спадает с ' + s.players[mu2].name + '.');
    }
  }

  /* гравитационная ловушка держит соседей до следующего хода её владельца */
  for (var tr = 0; tr < s.players.length; tr++) {
    var qtr = s.players[tr];
    if (qtr.noTargetIdx !== null && qtr.noTargetIdx !== undefined && qtr.noTargetOwner === s.turn) {
      qtr.noTargetIdx = null;
      qtr.noTargetOwner = null;
      events.push('Гравитационная ловушка ослабла: ' + qtr.name + ' снова может наносить урон.');
    }
  }

  resetTurnStart(s.players[s.turn]);

  var startP2 = s.players[s.turn];
  if (startP2.tauntDamage > 0 && startP2.noTargetIdx !== null && startP2.noTargetIdx !== undefined &&
      startP2.forceAttack === startP2.noTargetIdx) {
    startP2.tauntDamage = 0;
    startP2.tauntFrom = null;
    startP2.forceAttack = null;
    events.push('Рёв снят: обидчика защищает ловушка.');
  }
  var cur = s.players[s.turn];

  if (cur.forceAttack !== null && cur.forceAttack !== undefined) {
    events.push(cur.name + ' обязан атаковать ' +
      (cur.forceAttack >= 0 ? s.players[cur.forceAttack].acc : 'соседа') +
      (cur.forceNot !== null && cur.forceNot !== undefined ? ', но не ' + s.players[cur.forceNot].acc : '') + '.');
  }

  if (cur.skipNext > 0) {
    var purgeChoice = findSkipPurge(s, cur);

    if (purgeChoice && s.humanIdx === cur.idx) {
      /* человек решает сам: сыграть карту против пропуска или пропустить */
      s.pendingSkip = { idx: cur.idx, choice: purgeChoice };
      events.push(cur.name + ': ход под пропуском, есть карта против пропуска.');
    } else {
      cur.skipNext = 0;
      cur.noTakeArtifacts = 0;
      events.push(cur.name + ' пропускает ход.');
      var prevSkipSeat = s.turn;
      s.turn = nextAlive(s, s.turn);
      if (s.turn <= prevSkipSeat) s.round++;
      resetTurnStart(s.players[s.turn]);
    }
  }
  var startP = s.players[s.turn];
  if (startP.dotStart) {
    startP.dotStart = false;
    startP.dot = 0;
  }
}

/* карта, которая снимает пропуск: способность или артефакт с операцией purge */
/* как бот-цель отвечает на выбор «ресурсы или урон» */
function pickTargetModeForBot(s, targetIdx, modes) {
  var t = s.players[targetIdx];
  for (var i = 0; i < modes.length; i++) {
    var isResources = (modes[i].ops || []).some(function (op) { return op.t === 'mental' && op.n < 0; });
    if (isResources) {
      if (t.mental >= 3 && t.hand.length > 0) return i;
      return i === 0 ? 1 : 0;
    }
  }
  return 0;
}

/* способности, доступные для выбора: свежий пул, старый и новый сброс */
function abilityCandidates(actor, excludeId) {
  var list = [];
  var sources = [
    { arr: actor.pool, name: 'пула' },
    { arr: actor.oldDiscard, name: 'доступного сброса' },
    { arr: actor.newDiscard, name: 'недоступного сброса' }
  ];

  for (var si = 0; si < sources.length; si++) {
    for (var ci = 0; ci < sources[si].arr.length; ci++) {
      if (excludeId && sources[si].arr[ci].id === excludeId) continue;
      list.push({
        card: sources[si].arr[ci],
        source: sources[si].arr,
        index: ci,
        sourceName: sources[si].name
      });
    }
  }
  return list;
}

function findSkipPurge(s, p) {
  if (true) {
    for (var i = 0; i < p.abilities.length; i++) {
      var ab = p.abilities[i];
      var lists = ab.modes ? ab.modes.map(function (m) { return m.ops || []; }) : [ab.ops || []];
      var hasPurge = lists.some(function (ops) {
        return ops.some(function (op) { return op.t === 'purge'; });
      });
      if (hasPurge && p.mana >= (ab.cost || 0)) {
        return { kind: 'ability', index: i, name: ab.name, mana: ab.cost || 0, mental: 0 };
      }
    }
  }

  if (p.noArtifacts === 0) {
    for (var j = 0; j < p.hand.length; j++) {
      var art = artifactById(p.hand[j]);
      var hasPurgeArt = (art.ops || []).some(function (op) { return op.t === 'purge'; });
      if (!hasPurgeArt) continue;
      var pay = art.world === p.world ? 0 : (art.mentalCost || art.cost);
      if (p.mental >= pay) {
        return { kind: 'artifact', index: j, name: art.name, mana: 0, mental: pay };
      }
    }
  }

  return null;
}

/* применяем карту против пропуска */
function useSkipPurge(s, p, choice, events) {
  var purgeOps = [];

  if (choice.kind === 'ability') {
    var ab = p.abilities[choice.index];
    p.mana -= choice.mana;
    p.abilities.splice(choice.index, 1);
    pileAfterUse(s, p, ab, events);
    purgeOps = (ab.modes ? ab.modes[0].ops : ab.ops) || [];
  } else {
    var cardId = p.hand[choice.index];
    p.mental -= choice.mental;
    p.hand.splice(choice.index, 1);
    pileArtifact(s, cardId);
    purgeOps = (artifactById(cardId).ops) || [];
  }

  p.skipNext = 0;
  p.noAttack = 0;
  p.noAbilities = 0;
  p.noArtifacts = 0;
  events.push(p.name + ' играет ' + choice.name + ' и не пропускает ход.');

  applyOps(s, p, purgeOps, {}, events);
}

function nextAlive(s, from) {
  for (var i = 1; i <= s.players.length; i++) {
    var idx = (from + i) % s.players.length;
    if (s.players[idx].alive) return idx;
  }
  return from;
}

function checkWinner(s) {
  var alive = [];
  for (var i = 0; i < s.players.length; i++) if (s.players[i].alive) alive.push(i);
  if (alive.length === 1) {
    s.winner = alive[0];
    s.phase = 'over';
  } else if (alive.length === 0) {
    s.winner = null;
    s.phase = 'over';
  }
}

function isOver(s) {
  return s.phase === 'over';
}

function me(s) {
  return s.players[s.turn];
}

/* ---------- бот ---------- */

/* Насколько персонаж в опасности: ноль — целый, единица — на грани. */
function dangerLevel(p) {
  return Math.max(0, Math.min(1, 1 - p.hp / Math.max(1, p.maxHp)));
}

/* Средний урон, который может прилететь за круг. */
function incomingThreat(s, actor) {
  var sum = 0;
  for (var i = 0; i < s.players.length; i++) {
    if (i === actor.idx || !s.players[i].alive) continue;
    sum += s.players[i].dmg;
  }
  return Math.max(3, sum);
}

function scoreOps(ops, s, actor, target) {
  var danger = dangerLevel(actor);
  var threat = incomingThreat(s, actor);
  var aggro = actor.style === 'aggro' ? 1 : (s.aggression || 0);
  var caution = actor.style === 'caution' ? 1 : (s.caution || 0);
  var dmgMul = 1.1 * (1 + aggro * 1.5) * (1 - caution * 0.45);
  var defMul = (1 - aggro * 0.9) * (1 + caution * 2);
  var val = 0;
  for (var i = 0; i < ops.length; i++) {
    var op = ops[i];
    var n = op.n || 0;
    var who = op.who || 'self';
    var count = 1;
    if (who === 'others') count = 0;
    for (var j = 0; j < s.players.length; j++) if (j !== actor.idx && s.players[j].alive) count++;
    if (who === 'neighbors') count = neighbors(s, actor.idx).length;

    if (op.t === 'dmg' || op.t === 'dmgNoEnergy') {
      if (who === 'self') val -= n * dmgMul * (1 - aggro * 0.7) * (1 + caution);
      else val += n * dmgMul * count;
    } else if (op.t === 'dmgMissing' || op.t === 'dmgMissingMental' || op.t === 'dmgDiff' || op.t === 'shieldBreaker' || op.t === 'dmgIfArtifacts') {
      val += (op.plain || op.base || 3) * 1.1 * count;
    } else if (op.t === 'heal') {
      var missingHp = actor.maxHp - actor.hp;
      val += Math.min(op.n || 0, missingHp) * (1 + danger * 2) * defMul;
    } else if (op.t === 'shield' || op.t === 'dmgReduce' || op.t === 'blockNext') {
      var absorb = Math.min(op.n || 3, threat);
      val += absorb * (1 + danger * 2.5) * defMul;
    } else if (op.t === 'skip') {
      val += 4.0 * count * (1 + danger) * (1 + caution * 0.6);
    }
    else if (op.t === 'dot') val += (op.n || 0) * 1.0 * count;
    else if (op.t === 'stealEnergy' || op.t === 'stealMental') {
      val += (op.n || 0) * 0.8 * count;
    } else if (op.t === 'energy' || op.t === 'mental') {
      val += who === 'self' ? n * 0.5 : -n * 0.6 * count;
    } else if (op.t === 'stealArtifact' || op.t === 'discardArtifact' || op.t === 'stealAbility' || op.t === 'discardAbility') {
      val += 2.5 * count;
    } else if (op.t === 'extraAction') val += 4.5 * (op.n || 1);
    else if (op.t === 'buff') val += (op.n || 0) * 1.2;
    else if (op.t === 'mark' || op.t === 'tax' || op.t === 'noAttack' || op.t === 'noAbilities' || op.t === 'noArtifacts') val += 2.0 * count;
    else if (op.t === 'scanMark') val += 3.0 * count;
    else if (op.t === 'noAttackAt') val += 2.0 * count;
    else if (op.t === 'purge') val += 1.0;
    else if (op.t === 'taunt') val += 3.0;
    else if (op.t === 'puppet') val += 3.5;
    else if (op.t === 'weaken') val += 2.0 * count;
    else if (op.t === 'drawArtifact' || op.t === 'drawAbility' || op.t === 'returnAbility') val += 1.5 * (op.n || 1);
    else if (op.t === 'forceAttack') val += 2.0;
  }
  if (s.preferExtra && ops.some(function (o) { return o.t === 'extraAction'; })) {
    val *= 2.5;
  }
  if (s.preferShield && ops.some(function (o) { return o.t === 'shield'; })) {
    val *= 2.5;
  }
  if (s.counterAware) {
    var foeArtifacts = 0;
    var foeAbilities = 0;
    var foes = 0;
    for (var fi = 0; fi < s.players.length; fi++) {
      if (fi === actor.idx || !s.players[fi].alive) continue;
      foeArtifacts += s.players[fi].hand.length;
      foeAbilities += s.players[fi].abilities.length;
      foes++;
    }
    var avgArt = foes ? foeArtifacts / foes : 0;
    var avgAb = foes ? foeAbilities / foes : 0;
    for (var oi = 0; oi < ops.length; oi++) {
      var t = ops[oi].t;
      if (t === 'stealArtifact' || t === 'discardArtifact' || t === 'discardAllArtifacts' || t === 'discardHalfArtifacts' || t === 'noArtifacts') {
        val += avgArt * 1.5;
      }
      if (t === 'stealAbility' || t === 'discardAbility' || t === 'noAbilities') {
        val += avgAb * 0.8;
      }
    }
  }
  return val;
}

function candidates(s, p) {
  var out = [];
  var weak = pickWeakest(s, p.idx, -1);

  if (p.noAttack === 0) {
    var nb = neighbors(s, p.idx);
    for (var i = 0; i < nb.length; i++) {
      if (p.restrictArmed && p.restrictTarget !== null && nb[i] === p.restrictTarget) continue;
      if (p.noAttackAtArmed && p.noAttackAt !== null && nb[i] === p.noAttackAt) continue;
      var t = s.players[nb[i]];
      var eff = Math.min(t.hp, p.dmg + p.buff);
      var forcedBonus = 0;
      if (p.forceNot !== null && nb[i] === p.forceNot) continue;
      if (p.forceAttack === nb[i]) forcedBonus = 100;
      else if (p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack !== -1 && p.forceAttack !== nb[i]) continue;
      out.push({ action: 'attack', picks: { target: nb[i] }, score: forcedBonus + 0.8 + eff * 1.3 + (t.hp <= 4 ? 2 : 0) + (s.round > 30 ? 3 : 0) });
    }
  }

  for (var j = 0; j < p.abilities.length; j++) {
    var ab = p.abilities[j];
    if (ab.reaction) continue;
    var variants = ab.modes ? ab.modes.map(function (m, mi) { return { def: m, mode: mi }; }) : [{ def: ab, mode: null }];
    for (var v = 0; v < variants.length; v++) {
      var def = variants[v].def;
      var cost = def.cost === undefined ? ab.cost : def.cost;
      if (p.mana < cost + p.tax) continue;
      if (s.forbidExpensive && cost >= s.forbidExpensive) continue;
      if (s.forbidAbilityMin && cost >= s.forbidAbilityMin) continue;
      if (p.noAbilities > 0) continue;
      if (ab.needArtifacts && p.hand.length < ab.needArtifacts) continue;
      if (ab.requireArtifacts && p.hand.length < ab.requireArtifacts) continue;
      if (hasShieldOp(def) && shieldCardsFull(p)) continue;

      var opsAb = def.ops || [];
      if (selfDamageWouldKill(p, opsAb)) continue;
      var onlyHealAb = opsAb.length && opsAb.every(function (o) { return o.t === 'heal' || o.t === 'shield' || o.t === 'blockNext'; });
      var anyDamageAb = opsAb.some(function (o) { return o.t === 'dmg' || o.t === 'shieldBreaker' || o.t === 'dmgDiff'; });
      if (opsAb.some(function (o) { return o.t === 'blockNext'; }) && p.blockNext > 0) continue;
      if (onlyHealAb && !anyDamageAb && p.hp >= p.maxHp) continue;

      var needT = needsTarget(def);
      if (needT && weak === null) continue;
      var sc = scoreOps(def.ops || [], s, p, needT ? weak : null);
      var value = sc / Math.sqrt(Math.max(1, cost));
      out.push({
        action: 'ability',
        picks: { ability: j, mode: variants[v].mode, target: needT ? weak : null },
        score: value
      });
    }
  }

  for (var k = 0; k < p.hand.length; k++) {
    var art = artifactById(p.hand[k]);
    var pay = art.world !== p.world ? art.cost : 0;
    if (p.antiArtifacts) pay = Math.max(0, pay - 2);

    /* обмен не требует менталки и не заканчивает ход: его стоит рассмотреть всегда */
    var manaGap = p.maxMana - p.mana;
    if (manaGap > 0) {
      var exScore = Math.min(art.trade, manaGap) * 1.2;
      var unlockBonus = 0;
      for (var ua = 0; ua < p.abilities.length; ua++) {
        var uab = p.abilities[ua];
        if (uab.reaction) continue;
        var ucost = (uab.modes ? Math.min.apply(null, uab.modes.map(function (m) { return m.cost; })) : uab.cost);
        if (ucost > p.mana && ucost <= p.mana + Math.min(art.trade, manaGap)) { unlockBonus = 5.0; break; }
      }
      out.push({
        action: 'exchange',
        picks: { artifact: k, mode: 0 },
        score: exScore + unlockBonus
      });
    }
    var nextCard = nextExchangeCard(p);
    if (nextCard && nativeHandCount(p) < p.handLimit) {
      var cv = scoreOps(nextCard.ops || [], s, p, weak) / Math.sqrt(Math.max(1, nextCard.cost));
      out.push({ action: 'exchange', picks: { artifact: k, mode: 1 }, score: cv * 0.85 + (p.abilities.length === 0 ? 2.0 : 0) });
    }

    if (p.mental < pay) continue;
    if (s.forbidArtifactMin && art.cost >= s.forbidArtifactMin) continue;
    if (p.noArtifacts > 0) continue;
    if (hasShieldOp(art) && shieldCardsFull(p)) continue;

    var opsArt = art.ops || [];
    if (selfDamageWouldKill(p, opsArt)) continue;
    var onlyHealArt = opsArt.length && opsArt.every(function (o) { return o.t === 'heal' || o.t === 'shield' || o.t === 'blockNext'; });
    var anyDamageArt = opsArt.some(function (o) { return o.t === 'dmg' || o.t === 'shieldBreaker' || o.t === 'dmgDiff'; });
    if (opsArt.some(function (o) { return o.t === 'blockNext'; }) && p.blockNext > 0) continue;
    if (onlyHealArt && !anyDamageArt && p.hp >= p.maxHp) continue;
    var needA = needsTarget(art);
    if (needA && weak === null) continue;
    var scA = scoreOps(art.ops, s, p, needA ? weak : null);

    /* лёгкий штраф только за совсем большую руку */
    var clutter = 1 / (1 + Math.max(0, p.hand.length - 6) * 0.1);

    out.push({
      action: 'useArtifact',
      picks: { artifact: k, target: needA ? weak : null },
      score: (scA / Math.sqrt(Math.max(1, pay + 1))) * clutter + (s.round > 30 && anyDamageArt ? 2 : 0)
    });
  }

  if (p.charId === 'zhulien' && p.noAttack === 0) {
    var nbS = neighbors(s, p.idx);
    for (var si2 = 0; si2 < nbS.length; si2++) {
      if (s.players[nbS[si2]].hand.length) {
        out.push({ action: 'attack', picks: { target: nbS[si2], steal: true }, score: 3.0 });
      }
    }
  }
  if (p.charId === 'mirai' && !p.passiveUsed.trade) {
    for (var mi = 0; mi < s.players.length; mi++) {
      if (mi === p.idx || !s.players[mi].alive || !s.players[mi].hand.length) continue;
      out.push({ action: 'trade', picks: { target: mi }, score: 2.2 });
    }
  }
  if (p.charId === 'glyuk' && nativeHandCount(p) === 0 && !p.passiveUsed.restore && (p.pool.length || p.oldDiscard.length)) {
    out.push({ action: 'restore', picks: {}, score: 3.5 });
  }
  if (!p.tookArtifact && !p.noTakeArtifacts && (s.deck.length || s.oldDiscard.length || s.newDiscard.length) && p.hand.length < p.artifactLimit) {
    /* взятие артефакта не тратит действие, поэтому бот ценит его выше */
    out.push({ action: 'take', picks: {}, score: 3.4 });
  }

  /* один пропуск за ход: бот не выбирает вторую карту с пропуском */
  if (p.skipGivenThisTurn) {
    out = out.filter(function (c) {
      var cardDef = null;
      if (c.action === 'ability' && c.picks && c.picks.ability !== undefined) cardDef = p.abilities[c.picks.ability];
      if (c.action === 'useArtifact' && c.picks && c.picks.artifact !== undefined) cardDef = artifactById(p.hand[c.picks.artifact]);
      if (!cardDef) return true;
      if (cardDef.modes) return true;
      return !(cardDef.ops || []).some(function (o) { return o.t === 'skip'; });
    });
  }

  /* Пьяная траектория: только при наличии урона и не в автора урона */
  out = out.filter(function (c) {
    if (c.action === 'ability' && c.picks && c.picks.ability !== undefined) {
      var refAb = p.abilities[c.picks.ability];
      if (refAb && refAb.reflectLast) {
        if (!(p.lastDamage > 0)) return false;
        if (c.picks.target === p.lastAttacker) return false;
      }
    }
    return true;
  });

  /* ловушка: бот не выбирает действия, которые вредят её владельцу */
  if (p.noTargetIdx !== null && p.noTargetIdx !== undefined) {
    out = out.filter(function (c) {
      if (c.action === 'attack') return c.picks && c.picks.target !== p.noTargetIdx;
      return !trapBlocksTarget(s, p, c.picks || {});
    });
    if (!out.length) out.push({ action: 'pass', picks: {}, score: 1 });
  }

  /* затянувшаяся партия: боты предпочитают действия с уроном, но не пропускают ход */
  if (s.round > 30) {
    var dmgActions = out.filter(function (c) {
      return c.action === 'attack' || c.action === 'useArtifact' || c.action === 'ability';
    });
    if (dmgActions.length) return dmgActions;
  }

  /* под рёвом бот может только ударить обидчика */
  if (p.tauntDamage > 0 && p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack >= 0) {
    var onlyAttack = out.filter(function (c) { return c.action === 'attack' && c.picks && c.picks.target === p.forceAttack; });
    if (onlyAttack.length) return onlyAttack;
    out = [{ action: 'attack', picks: { target: p.forceAttack }, score: 999 }];
  }

  return out;
}

function pickBest(list) {
  var best = list[0];
  for (var i = 1; i < list.length; i++) {
    if (list[i].score > best.score) best = list[i];
  }
  return best;
}

/* Жёсткий порядок: пока есть способность — играем её; нет энергии — добываем её;
   затем артефакты; обычная атака только когда не осталось ничего другого. */
function priorityMove(s, p) {
  var list = candidates(s, p);
  var byAction = function (a) {
    return list.filter(function (c) { return c.action === a; });
  };

  /* 1. артефакт — самое приоритетное */
  var artifacts = byAction('useArtifact');
  if (artifacts.length) return pickBest(artifacts);

  /* 2. взять артефакт */
  var takes = byAction('take');
  if (takes.length) return pickBest(takes);

  /* 3. способности */
  var abilities = byAction('ability');
  if (abilities.length) return pickBest(abilities);

  /* 4. нет энергии на способность — меняем артефакт на энергию */
  var exchanges = list.filter(function (c) { return c.action === 'exchange' && c.picks.mode === 0; });
  if (p.abilities.length && exchanges.length) return pickBest(exchanges);

  /* 5. обычная атака — последняя */
  var attacks = byAction('attack');
  if (attacks.length) return pickBest(attacks);

  var rest = list.filter(function (c) {
    return c.action === 'trade' || c.action === 'restore' || c.action === 'exchange';
  });
  if (rest.length) return pickBest(rest);

  return { action: 'pass', picks: {}, score: 0 };
}

function comboMove(s, p) {
  if (!p.comboMode) return null;

  var altarIdx = p.hand.indexOf('altar');
  var neuroIdx = p.hand.indexOf('neyrostim');

  var list = candidates(s, p).filter(function (c) { return c.action === 'useArtifact'; });
  var byIndex = function (idx) {
    for (var i = 0; i < list.length; i++) {
      var ai = list[i].picks.artifact === undefined ? 0 : list[i].picks.artifact;
      if (ai === idx) return list[i];
    }
    return null;
  };

  /* первый шаг: оба в руке, начинаем с алтаря */
  if (!p.comboAltarUsed && !p.comboNeuroUsed && altarIdx >= 0 && neuroIdx >= 0) {
    return byIndex(altarIdx) || null;
  }

  /* последний шаг: нейростимулятор, когда действий больше не осталось */
  if (p.comboAltarUsed && !p.comboNeuroUsed && neuroIdx >= 0 && p.extraActions === 0) {
    return byIndex(neuroIdx) || null;
  }
  return null;
}

function chooseAntiBuff(s, p) {
  if (p.style === 'hoarder' || p.style === 'hoarder3' || p.style === 'cycle5') return 2;
  if (p.style === 'aggro') return 0;
  if (p.style === 'caution') return 1;
  if (p.style === 'random') return Math.floor(rand(s) * 3) % 3;
  if (p.hp <= p.maxHp / 2) return 1;
  if (p.noTakeArtifacts === 0 && (s.deck.length || s.oldDiscard.length || s.newDiscard.length)) return 2;
  return 0;
}

function botMove(s, noise) {
  if (s.phase !== 'main') return null;
  var p = me(s);

  if (p.antiChoicePending) {
    return { action: 'antiChoice', picks: { choice: chooseAntiBuff(s, p) }, score: 100 };
  }

  /* бот всегда берёт бесплатный артефакт перед своим действием */
  var tauntBlocks = p.tauntDamage > 0 && p.forceAttack !== null && p.forceAttack !== undefined &&
    p.forceAttack >= 0 && neighbors(s, p.idx).indexOf(p.forceAttack) >= 0;
  if (!p.tookArtifact && !p.noTakeArtifacts && !tauntBlocks &&
      (s.deck.length || s.oldDiscard.length || s.newDiscard.length) && p.hand.length < p.artifactLimit) {
    return { action: 'take', picks: {}, score: 99 };
  }

  if (p.comboMode) {
    var comboPick = comboMove(s, p);
    if (comboPick) return comboPick;
  }

  /* копящий стиль: сначала набивает руку артефактами, потом играет как обычно */
  if ((p.style === 'hoarder' && p.hand.length < p.artifactLimit) ||
      (p.style === 'hoarder3' && p.hand.length < 3)) {
    var hoardList = candidates(s, p);
    var takes = hoardList.filter(function (c) { return c.action === 'take'; });
    if (takes.length) return pickBest(takes);
  }

  /* цикл: копит до пяти, играет обычным стилем, пока не останется одна карта */
  if (p.style === 'cycle5') {
    if (p.hoardMode === undefined) p.hoardMode = true;
    if (p.hoardMode && p.hand.length >= 5) p.hoardMode = false;
    if (!p.hoardMode && p.hand.length <= 1) p.hoardMode = true;
    if (p.hoardMode) {
      var c5list = candidates(s, p);
      var c5takes = c5list.filter(function (c) { return c.action === 'take'; });
      if (c5takes.length) return pickBest(c5takes);
    }
  }

  if (s.priority) return priorityMove(s, p);
  var list = candidates(s, p);
  if (!list.length) return { action: 'pass', picks: {}, score: 0 };
  var best = list[0];
  for (var i = 1; i < list.length; i++) {
    if (list[i].score > best.score) best = list[i];
  }
  if (noise && rand(s) < noise && list.length > 1) {
    var alt = list[Math.floor(rand(s) * list.length)];
    return alt;
  }
  return best;
}

function botPickChoice(s, p) {
  var best = null;
  var bestVal = -Infinity;
  for (var i = 0; i < p.pool.length; i++) {
    var ab = p.pool[i];
    var defs = ab.modes ? ab.modes : [ab];
    for (var d = 0; d < defs.length; d++) {
      var sc = scoreOps(defs[d].ops || [], s, p, pickWeakest(s, p.idx, -1));
      var val = sc / Math.max(1, defs[d].cost === undefined ? ab.cost : defs[d].cost);
      if (val > bestVal) { bestVal = val; best = ab.id; }
    }
  }
  return best;
}

function runBotsPick(s, humanIdx) {
  var guard = 0;
  while (s.phase === 'pick' && guard++ < 200) {
    var who = s.pickOrder[s.pickIndex];
    if (who === humanIdx) break;
    var choice = botPickChoice(s, s.players[who]);
    if (!choice) break;
    var r = pickAbility(s, choice);
    if (!r.ok) break;
  }
  return [];
}

/* ---------- текст ---------- */

function statusText(s) {
  var p = me(s);
  if (s.phase === 'over') {
    return s.winner === null ? 'Партия окончена, все выбыли.' : 'Партия окончена, победил ' + s.players[s.winner].name + '.';
  }
  var parts = [];
  parts.push('Ваш ход, круг ' + s.round + '. Вы ' + p.name + '.');
  parts.push('Здоровье ' + p.hp + ' из ' + p.maxHp + '.');
  parts.push('Менталка ' + p.mental + ' из ' + p.maxMental + '. Энергия ' + p.mana + ' из ' + p.maxMana + '.');
  parts.push('Остальные участники.');
  for (var i = 0; i < s.players.length; i++) {
    var q = s.players[i];
    if (i === p.idx) continue;
    parts.push(q.alive ? q.name + ': ' + q.hp + ' из ' + q.maxHp + '.' : q.name + ': выбыл.');
  }
  parts.push('Артефактов в руке: ' + p.hand.length + '.');
  parts.push(p.abilities.length
    ? 'Способности: ' + p.abilities.map(function (a) { return a.name + ' (' + a.cost + ')'; }).join('; ') + '.'
    : 'Способностей в руке нет.');
  return parts.join(' ');
}

module.exports = {
  newGame: newGame,
  apply: apply,
  nextStep: nextStep,
  botMove: botMove,
  candidates: candidates,
  isOver: isOver,
  me: me,
  statusText: statusText,
  playerTargets: playerTargets,
  neighbors: neighbors,
  pickOptions: pickOptions,
  pickOwner: pickOwner,
  pickAbility: pickAbility,
  runBotsPick: runBotsPick,
  abilityOptions: abilityOptions,
  charById: charById,
  artifactById: artifactById,
  abilityById: abilityById,
  WORLD_LIST: D.WORLDS,
  ARCHETYPE_LIST: D.ARCHETYPES
};

  });

  window.GameData = require("game-data.js");
  window.Engine = require("engine.js");
})();