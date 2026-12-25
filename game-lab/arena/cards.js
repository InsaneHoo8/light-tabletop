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
