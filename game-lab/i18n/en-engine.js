/* Правила перевода сообщений движка с русского на английский.
   Каждое правило применяется к одному предложению целиком, поэтому шаблоны
   начинаются с ^ и заканчиваются $.
   Имя в шаблоне — это всё, что не содержит точку, запятую, двоеточие и кавычки.
*/

export default {
  rules: [
    [/^Щит (.+): (\d+) из (\d+)\.$/, 'Shield of $1: $2 of $3.'],
    [/^Рёв снят: обидчика защищает ловушка\.$/, 'Roar lifted: the bully is protected by the trap.'],
    [/^Рёв снят: (.+) под защитой ловушки\.$/, 'Roar lifted: $1 is protected by the trap.'],
    [/^Ваш ход, круг (\d+)\.$/, 'Your turn, round $1.'],
    [/^Вы (.+)\.$/, 'You are $1.'],
    [/^Здоровье (\d+) из (\d+)\.$/, 'Health $1 of $2.'],
    [/^Менталка (\d+) из (\d+)\.$/, 'Mental $1 of $2.'],
    [/^Энергия (\d+) из (\d+)\.$/, 'Energy $1 of $2.'],
    [/^Остальные участники\.$/, 'Other players.'],
    [/^(.+): (\d+) из (\d+)\.$/, '$1: $2 of $3.'],
    [/^(.+): выбыл\.$/, '$1: eliminated.'],
    [/^Артефактов в руке: (\d+)\.$/, 'Artifacts in hand: $1.'],
    [/^Способности: (.+)\.$/, 'Abilities: $1.'],
    [/^Способностей в руке нет\.$/, 'No abilities in hand.'],

    [/^(.+) подчиняет: (.+)\.$/, '$1 controls: $2.'],
    [/^Психоз: (.+) бьёт способностью «(.+)»\.$/, 'Psychosis: $1 strikes with the ability "$2".'],
    [/^Психоз: (.+) бьёт обычной атакой на (\d+)\.$/, 'Psychosis: $1 strikes with a basic attack for $2.'],
    [/^(.+) смотрит верх колоды, но брать нечего\.$/, '$1 looks at the top of the deck, but there is nothing to take.'],

    [/^(.+) не может наносить урон (.+)\.$/, '$1 cannot deal damage to $2.'],
    [/^Гравитационная ловушка: наносить урон (.+) нельзя\.$/, 'Gravity trap: you cannot deal damage to $1.'],
    [/^Гравитационная ловушка: это заденет (.+), а наносить ему урон нельзя\.$/, 'Gravity trap: that would hit $1, and dealing damage to them is banned.'],
    [/^Гравитационная ловушка: бить некого, других соседей нет\.$/, 'Gravity trap: no one left to hit, no other neighbors.'],

    [/^Под рёвом можно только ударить (.+)\.$/, 'Under the roar you can only strike $1.'],
    [/^Рёв снят: дотянуться до обидчика нельзя\.$/, 'Roar lifted: the bully is out of reach.'],

    [/^(.+) обязан ударить (.+) и получит (\d+) урона во время удара\.$/, '$1 must strike $2 and will take $3 damage during the strike.'],
    [/^Рёв: (.+) получает (\d+) урона за удар\.$/, 'Roar: $1 takes $2 damage for the strike.'],
    [/^Снижение урона от щита закончилось\.$/, 'Shield damage reduction has ended.'],

    [/^(.+) тратит действие на пропуск и восстанавливает менталку: (\d+) стало (\d+) из (\d+); осталось дополнительных действий: (\d+)\.$/,
      '$1 spends an action on the pass and recovers mental: $2 to $3 of $4. Extra actions left: $5.'],

    [/^Запрет брать артефакты из колоды\.$/, 'Taking artifacts from the deck is banned.'],
    [/^Запрет: способности от (\d+), артефакты от (\d+)\.$/, 'Ban: abilities from $1, artifacts from $2.'],

    [/^(.+): сбрасывать нечего\.$/, '$1: nothing to discard.'],
    [/^(.+) возвращает способность «(.+)» в руку\.$/, '$1 returns the ability "$2" to hand.'],

    [/^(.+) на своём ходу обязан атаковать соседа, но не (.+)\.$/, '$1 must attack a neighbour on their turn, but not $2.'],
    [/^(.+) обязан атаковать соседа, но не (.+)\.$/, '$1 must attack a neighbour, but not $2.'],
    [/^(.+) обязан атаковать соседа\.$/, '$1 must attack a neighbour.'],

    /* частные случаи раньше общих */
    [/^Цель бьёт слабее на (\d+)\.$/, 'The target hits $1 weaker.'],
    [/^(.+) бьёт слабее на (\d+)\.$/, '$1 hits $2 weaker.'],
    [/^(.+) усиливает свой урон на (\d+) на (\d+) хода\.$/, '$1 boosts its damage by $2 for $3 turn.'],
    [/^Партия окончена, все выбыли\.$/, 'The game is over: everyone was eliminated.'],

    /* особые случаи, которые должны срабатывать раньше общих правил */
    [/^(.+) меняется: отдаёт (.+) и берёт (.+)\.$/, '$1 swaps: gives away $2 and takes $3.'],
    [/^(.+) сбрасывает контроль и запреты\.$/, '$1 clears control effects and bans.'],
    [/^(.+) восстанавливает (\d+) способности без действия\.$/, '$1 recovers $2 abilities without spending an action.'],
    [/^Партия окончена, победил (.+)\.$/, '$1 wins the game.'],
    [/^Партия окончена, ничья\.$/, 'The game is over: a draw.'],
    [/^Ничья\.$/, 'A draw.'],
    [/^(.+) наносит (.+) урона (.+)\.$/, '$1 deals $2 damage to $3.'],
    [/^Метка контракта на (.+)\.$/, 'Contract mark on $1.'],
    [/^Психоз: (.+) бьёт способностью «(.+)"\.$/, 'Psychosis: $1 hits with the ability "$2".'],
    [/^Психоз: (.+) бьёт способностью «(.+)"\u00bb\.$/, 'Psychosis: $1 hits with the ability "$2".'],
    [/^Психоз: (.+) применяет (.+)\.$/, 'Psychosis: $1 uses $2.'],
    [/^Психоз: (.+)\.$/, 'Psychosis: $1.'],
    /* урон и здоровье */
    [/^(.+) получает (\d+)\.$/, '$1 takes $2 damage.'],
    [/^Осталось (\d+) из (\d+)\.$/, '$1 of $2 health left.'],
    [/^(.+) восстанавливает (\d+) за задетую цель\.$/, '$1 restores $2 per target hit.'],
    [/^(.+) восстанавливает (\d+), теперь (\d+)\.$/, '$1 restores $2, now at $3.'],
    [/^(.+) выбывает\.$/, '$1 is eliminated.'],
    [/^Его артефакты уходят в сброс: (\d+)\.$/, 'Their artifacts go to the discard pile: $1.'],
    [/^(.+) бьёт (.+)\.$/, '$1 hits $2.'],
    [/^(.+) атакует (.+)\.$/, '$1 attacks $2.'],

    /* способности и артефакты */
    [/^(.+) применяет «(.+)» — (.+)\.$/, '$1 uses "$2" — $3.'],
    [/^(.+) применяет «(.+)»\.$/, '$1 uses "$2".'],
    [/^(.+) применяет (.+)\.$/, '$1 uses $2.'],
    [/^(.+) берёт «(.+)» из колоды\.$/, '$1 takes "$2" from the deck.'],
    [/^(.+) берёт из колоды: (.+)\.$/, '$1 draws from the deck: $2.'],
    [/^(.+) берёт артефактов: (\d+) и может ещё действовать\.$/, '$1 takes an artifact ($2) and may still act.'],
    [/^(.+): артефактов (\d+), урон (\d+)\.$/, '$1: $2 artifacts, damage $3.'],
    [/^(.+): артефактов (\d+) из нужных (\d+), урона нет\.$/, '$1: has $2 of the $3 artifacts required, no damage.'],
    [/^(.+) берёт артефактов: (\d+)\.$/, '$1 draws artifacts: $2.'],
    [/^(.+) забирает способность «(.+)» сверх лимита руки\.$/, '$1 takes the ability "$2" beyond the hand limit.'],
    [/^(.+) забирает способность «(.+)»\.$/, '$1 takes the ability "$2".'],
    [/^(.+) теряет способность «(.+)»\.$/, '$1 loses the ability "$2".'],
    [/^(.+) забирает (.+)\.$/, '$1 takes $2.'],
    [/^(.+) отдаёт (.+)\.$/, '$1 gives away $2.'],
    [/^(.+) возвращает «(.+)»\.$/, '$1 returns "$2".'],
    [/^(.+) сбрасывает (\d+) артефактов\.$/, '$1 discards $2 artifacts.'],
    [/^(.+) сбрасывает (.+)\.$/, '$1 discards $2.'],
    [/^(.+) меняется: отдаёт (.+) и берёт (.+)\.$/, '$1 swaps: gives away $2 and takes $3.'],
    [/^(.+) крадёт (.+) вместо удара\.$/, '$1 steals $2 instead of attacking.'],

    /* обмен */
    [/^(.+) обменивает (.+) и берёт «(.+)» из свежего пула\.$/, '$1 trades $2 and takes "$3" from the fresh pool.'],
    [/^(.+) обменивает (.+) и берёт «(.+)» сверху старого сброса\.$/, '$1 trades $2 and takes "$3" from the top of the old discard pile.'],
    [/^(.+) обменивает (.+) и получает «(.+)» из свежего пула по выбору, а также (\d+) энергии\.$/, '$1 trades $2 and takes "$3" from the fresh pool by choice, plus $4 energy.'],
    [/^(.+) обменивает (.+) на (\d+) энергии\.$/, '$1 trades $2 for $3 energy.'],
    [/^(.+) меняет (.+) на (\d+) энергии и берёт способность «(.+)» из свежего пула\.$/, '$1 trades $2 for $3 energy and takes the ability "$4" from the fresh pool.'],
    [/^(.+) меняет (.+) на (\d+) энергии и берёт способность «(.+)» сверху старого сброса\.$/, '$1 trades $2 for $3 energy and takes the ability "$4" from the top of the old discard pile.'],
    [/^(.+) меняет (.+) на (\d+) энергии\.$/, '$1 trades $2 for $3 energy.'],
    [/^Цель hits слабее на (\d+)\.$/, 'The target hits $1 weaker.'],
    [/^(.+) hits слабее на (\d+)\.$/, '$1 hits $2 weaker.'],
    [/^(.+) обменивает (.+) на энергию\.$/, '$1 trades $2 for energy.'],

    /* щиты */
    [/^Щит (.+): (\d+) из (\d+)\.$/, "$1's shield: $2 of $3."],
    [/^(.+): щит поглотил (\d+), осталось (\d+)\.$/, '$1: shield absorbed $2, $3 left.'],
    [/^(.+): щит поглотил (\d+), щит разрушен\.$/, '$1: shield absorbed $2 and broke.'],
    [/^Щит (.+) разрушен, карта уходит в сброс\.$/, "$1's shield is broken, the card goes to the discard pile."],
    [/^Щит (.+) уменьшен до (\d+)\.$/, "$1's shield reduced to $2."],
    [/^Защита (.+) гасит (\d+)\.$/, "$1's defence absorbs $2."],
    [/^Следующий удар будет заблокирован\.$/, 'The next hit will be blocked.'],

    /* ресурсы */
    [/^(.+): энергия (\d+)\.$/, '$1: energy $2.'],
    [/^(.+): менталка (\d+)\.$/, '$1: mental $2.'],
    [/^(.+): артефактов нет\.$/, '$1: no artifacts.'],

    /* эффекты и запреты */
    [/^Пропуск хода\.$/, 'Turn skipped.'],
    [/^(.+) пропускает ход и восстанавливает менталку: (\d+) стало (\d+) из (\d+)\.$/, '$1 skips the turn and recovers mental: $2 to $3 of $4.'],
    [/^Щит разрушен: все теряют по (\d+) энергии\.$/, 'Shield broken: everyone loses $1 energy.'],
    [/^Щит разрушен: (.+) теряет (\d+) энергии\.$/, 'Shield broken: $1 loses $2 energy.'],
    [/^Пропуск хода: (.+) пропустит следующий ход\.$/, 'Skip: $1 will miss the next turn.'],
    [/^Пропуск хода: цели нет\.$/, 'Skip: no target.'],
    [/^(.+) пропускает ход\.$/, '$1 skips a turn.'],
    [/^(.+) получает дополнительное действие\.$/, '$1 gains an extra action.'],
    [/^(.+) сбрасывает контроль и запреты\.$/, '$1 clears control effects and bans.'],
    [/^(.+) на следующем ходу не сможет бить (.+)\.$/, '$1 will not be able to hit $2 next turn.'],
    [/^(.+) полностью игнорирует урон, теряя две менталки\.$/, '$1 ignores the damage entirely, losing two mental.'],
    [/^Запрет обычной атаки\.$/, 'Basic attacks banned.'],
    [/^Запрет артефактов\.$/, 'Artifacts banned.'],
    [/^Запрет способностей\.$/, 'Abilities banned.'],
    [/^Запрет: способности от (\d+), артефакты от (\d+)\.$/, 'Ban: abilities from $1, artifacts from $2.'],
    [/^Дебаф: (\d+) урона в конце хода цели, если не вылечится\.$/, "Debuff: $1 damage at the end of the target's turn unless healed."],
    [/^Отложенный урон по (.+) срабатывает\.$/, 'Delayed damage on $1 triggers.'],
    [/^Отложенный урон снят лечением\.$/, 'Delayed damage removed by healing.'],
    [/^Получаемый урон снижен на (\d+) на (\d+) хода\.$/, 'Incoming damage reduced by $1 for $2 turn.'],
    [/^Урон следующей атаки увеличен на (\d+)\.$/, 'Next attack damage increased by $1.'],
    [/^Прибавка к урону: \+(\d+)\.$/, 'Damage bonus: +$1.'],

    /* просмотр карт */
    [/^(.+) смотрит карты (.+)\.$/, "$1 looks at $2's cards."],
    [/^(.+) смотрит верх колоды и берёт (.+), остальные возвращаются в колоду\.$/, '$1 looks at the top of the deck, takes $2, and puts the rest back.'],
    [/^(.+) берёт (.+), остальные карты возвращаются в колоду\.$/, '$1 takes $2, and the rest go back into the deck.'],
    [/^(.+) смотрит верх колоды: колода пуста\.$/, '$1 looks at the top of the deck: the deck is empty.'],
    [/^(.+) смотрит верх колоды: (.+)\.$/, '$1 looks at the top of the deck: $2.'],
    [/^Артефакты: нет\.$/, 'Artifacts: none.'],
    [/^Артефактов нет\.$/, 'No artifacts.'],
    [/^Артефакты: (.+)\.$/, 'Artifacts: $1.'],
    [/^Способности: нет\.$/, 'Abilities: none.'],
    [/^Способности: (.+)\.$/, 'Abilities: $1.'],

    /* реакции и прочее */
    [/^(.+) играет (.+) и не пропускает ход\.$/, '$1 plays $2 and does not skip the turn.'],
    [/^(.+): ход под пропуском, есть карта против пропуска\.$/, '$1: turn under a skip, and there is a card against it.'],
    [/^(.+) выбирает: (.+)\.$/, '$1 chooses: $2.'],
    [/^(.+): (.+) выбирает — (.+)\.$/, '$1: $2 chooses — $3.'],
    [/^Цель решает: отдать ресурсы или получить шесть урона\.$/, 'The target decides: hand over resources or take six damage.'],
    [/^Сейчас нечего решать\.$/, 'There is nothing to decide right now.'],
    [/^Сначала цель выбирает, отдать ресурсы или получить урон\.$/, 'The target must first choose: hand over resources or take damage.'],
    [/^Нет такого варианта\.$/, 'No such option.'],
    [/^(.+) играет реакцию «(.+)»\.$/, '$1 plays the reaction "$2".'],
    [/^(.+) играет реакцию «(.+)».?$/, '$1 plays the reaction "$2".'],
    [/^Парирование: весь удар возвращается нападающему\.$/, 'Parry: the whole hit returns to the attacker.'],
    [/^Пьяная траектория: урон уходит в соседа атакующего\.$/, "Drunk trajectory: the damage goes to the attacker's neighbour."],
    [/^Урон отменён, (.+) восстанавливает (\d+) и получает щит\.$/, 'Damage cancelled, $1 restores $2 and gains a shield.'],
    [/^Контракт: (.+) восстанавливает (\d+)\.$/, 'Contract: $1 restores $2.'],
    [/^Психоз: (.+) бьёт способностью «(.+)»\.$/, 'Psychosis: $1 hits with the ability "$2".'],
    [/^(.+) обязана ударить (.+)\.$/, '$1 must hit $2.'],
    [/^Цель обязана ударить соседа\.$/, 'The target must hit a neighbour.'],

    /* колода и сброс */
    [/^Старый сброс артефактов перемешан в колоду\.$/, 'The old artifact discard pile is shuffled into the deck.'],
    [/^Новый сброс артефактов перемешан в колоду\.$/, 'The new artifact discard pile is shuffled into the deck.'],
    [/^(.+) берёт в руку «(.+)»\.$/, '$1 takes "$2" into their hand.'],

    /* ошибки и служебные */
    [/^Партия окончена\.$/, 'The game is over.'],
    [/^Сейчас не ваш ход\.$/, 'It is not your turn.'],
    [/^Нечего обменивать\.$/, 'Nothing to trade.'],
    [/^Нет такого артефакта\.$/, 'No such artifact.'],
    [/^Рука заполнена\.$/, 'Your hand is full.'],
    [/^Рука заполнена: сначала сыграйте способность, потом возвращайте\.$/, 'Your hand is full: play an ability before returning one.'],
    [/^Брать нечего: пул и старый сброс пусты\.$/, 'Nothing to take: the pool and the old discard pile are empty.'],
    [/^Возвращать нечего: свежий пул и старый сброс пусты\. Из нового сброса брать нельзя, пока не закончится старый\.$/, 'Nothing to return: the fresh pool and the old discard pile are empty.'],
    [/^Выбор уже закончен\.$/, 'The pick is already over.'],
    [/^Некому выбирать\.$/, 'Nobody to pick.'],
    [/^Такой способности нет в вашем пуле\.$/, 'That ability is not in your pool.'],
    [/^Неизвестное действие\.$/, 'Unknown action.'],
    [/^Нужна цель\.$/, 'A target is required.'],
    [/^Бить можно только соседа\.$/, 'You can only hit a neighbour.'],
    [/^Обычная атака запрещена\.$/, 'Basic attacks are banned.'],
    [/^Способности запрещены\.$/, 'Abilities are banned.'],
    [/^Артефакты запрещены\.$/, 'Artifacts are banned.'],
    [/^У цели нет артефактов\.$/, 'The target has no artifacts.'],
    [/^Цель потеряла артефакт\.$/, 'The target lost an artifact.'],
    [/^Сейчас не ваш ход\.$/, 'It is not your turn.']
  ],

  phrases: {}
};
