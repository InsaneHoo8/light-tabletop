/* Собрано machine: node game-lab/tools/build-en.mjs. Не править руками. */

var WORLDS = {
  "fantasy": "Kingdoms of the Schism",
  "cyber": "Neonheim",
  "space": "Star Consortium",
  "earth404": "Earth 404"
};

var CHARACTERS = [
  {
    "id": "mirai",
    "name": "Mirai",
    "full": "Corporate Manipulator Mirai",
    "gen": "Mirai",
    "acc": "Mirai",
    "dat": "Mirai",
    "world": "cyber",
    "hp": 25,
    "dmg": 2,
    "mental": 5,
    "mana": 5,
    "handLimit": 4,
    "artifactLimit": 999,
    "passive": "Once per turn, exchanges one artifact with any player without spending an action.",
    "shieldCap": 5,
    "text": "Corporate Manipulator Mirai",
    "abilities": [
      {
        "id": "podkup",
        "name": "Bribe",
        "cost": 2,
        "target": true,
        "freeAction": true,
        "desc": "The target cannot attack you with a normal attack until the end of its next turn, the target cannot use abilities that target you until the end of its next turn",
        "ops": [
          {
            "t": "noAttackAt",
            "who": "target"
          },
          {
            "t": "noAbilityAt",
            "who": "target"
          }
        ]
      },
      {
        "id": "kontrakt",
        "name": "Assassination Contract",
        "cost": 2,
        "target": true,
        "desc": "Mark: whoever hits the target restores 3 health",
        "ops": [
          {
            "t": "mark",
            "who": "target",
            "heal": 3
          }
        ]
      },
      {
        "id": "audit",
        "name": "System Audit",
        "cost": 1,
        "target": true,
        "desc": "",
        "ops": [
          {
            "t": "auditMark",
            "who": "target",
            "n": 2
          }
        ]
      },
      {
        "id": "pogloshchenie",
        "name": "Asset Absorption",
        "cost": 2,
        "target": true,
        "desc": "Steals 1 artifact, restores 4 health",
        "ops": [
          {
            "t": "stealArtifact",
            "who": "target",
            "n": 1
          },
          {
            "t": "heal",
            "who": "self",
            "n": 4
          }
        ]
      },
      {
        "id": "parashyut",
        "name": "Golden Parachute",
        "cost": 2,
        "reaction": true,
        "desc": "Reaction: when taking damage at seven health or less, cancels the damage, restores five health and gives four shield.",
        "ops": [
          {
            "t": "negate"
          },
          {
            "t": "heal",
            "who": "self",
            "n": 5
          },
          {
            "t": "shield",
            "n": 4
          }
        ]
      },
      {
        "id": "vrazhdebnoe",
        "name": "Hostile Takeover",
        "cost": 3,
        "target": true,
        "desc": "Deals 4 damage to the chosen target, steals 2 artifacts",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 4
          },
          {
            "t": "stealArtifact",
            "who": "target",
            "n": 2
          }
        ]
      },
      {
        "id": "insayd",
        "name": "Insider Deal",
        "cost": 1,
        "freeAction": true,
        "chooseDiscard": true,
        "desc": "Discards 1 artifact",
        "ops": [
          {
            "t": "discardArtifact",
            "who": "self"
          },
          {
            "t": "chooseAbility",
            "n": 2
          }
        ]
      },
      {
        "id": "shantazh",
        "name": "Corporate Blackmail",
        "cost": 4,
        "target": true,
        "byTarget": true,
        "desc": "The target chooses: give Mirai up to 4 mental and 1 artifact — Mirai deals 2 damage — or take 6 damage; giving is possible only if the target has at least 1 mental and 1 artifact",
        "modes": [
          {
            "label": "the target gives up resources",
            "cost": 4,
            "target": true,
            "ops": [
              {
                "t": "stealMental",
                "who": "target",
                "n": 4
              },
              {
                "t": "stealArtifact",
                "who": "target",
                "n": 1
              },
              {
                "t": "dmg",
                "who": "target",
                "n": 2
              }
            ]
          },
          {
            "label": "deals 6 damage",
            "cost": 4,
            "target": true,
            "ops": [
              {
                "t": "dmg",
                "who": "target",
                "n": 6
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "hrom",
    "name": "Chrom",
    "full": "Cyborg Mercenary Chrom",
    "gen": "Chrom",
    "acc": "Chrom",
    "dat": "Chrom",
    "world": "cyber",
    "hp": 26,
    "dmg": 2,
    "mental": 4,
    "mana": 4,
    "handLimit": 4,
    "artifactLimit": 999,
    "passive": "While he has at least one point of shield, abilities and artifacts cost one point less.",
    "shieldCap": 5,
    "text": "Cyborg Mercenary Chrom",
    "abilities": [
      {
        "id": "overdrive",
        "name": "Overdrive",
        "cost": 1,
        "desc": "Adds 2 to the damage of its next attack",
        "ops": [
          {
            "t": "buff",
            "n": 2
          }
        ]
      },
      {
        "id": "samovosstanovlenie",
        "name": "Self-Repair System",
        "cost": 1,
        "desc": "Restores 4 health",
        "ops": [
          {
            "t": "heal",
            "who": "self",
            "n": 4
          }
        ]
      },
      {
        "id": "titan",
        "name": "Titanium Plating",
        "cost": 2,
        "desc": "Gives 5 shield",
        "ops": [
          {
            "t": "shield",
            "n": 5,
            "forever": true
          }
        ]
      },
      {
        "id": "zalp",
        "name": "Micromissile Salvo",
        "cost": 2,
        "desc": "Deals 3 damage to all opponents",
        "ops": [
          {
            "t": "dmg",
            "who": "others",
            "n": 3
          }
        ]
      },
      {
        "id": "shoker",
        "name": "Built-in Shocker",
        "cost": 2,
        "target": true,
        "desc": "Deals 3 damage to the target, or 4 if it has no energy, removes 2 energy",
        "ops": [
          {
            "t": "dmgNoEnergy",
            "who": "target",
            "n": 3,
            "zeroN": 4
          },
          {
            "t": "energy",
            "who": "target",
            "n": -2
          }
        ]
      },
      {
        "id": "stena",
        "name": "Defense Protocol \"Wall\"",
        "cost": 2,
        "freeAction": true,
        "desc": "Reduces incoming damage by 3 for 1 turn",
        "ops": [
          {
            "t": "dmgReduce",
            "n": 3
          }
        ]
      },
      {
        "id": "hladagent",
        "name": "Coolant Burst",
        "cost": 1,
        "desc": "Clears negative effects and skips, deals 2 damage to both neighbours",
        "ops": [
          {
            "t": "purge"
          },
          {
            "t": "dmg",
            "who": "neighbors",
            "n": 2
          }
        ]
      },
      {
        "id": "sudnyi",
        "name": "Doomsday Cannon Shot",
        "cost": 3,
        "target": true,
        "desc": "Deals 5 damage to the chosen target",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 5,
            "pierce": true
          }
        ]
      }
    ]
  },
  {
    "id": "glyuk",
    "name": "Glitch",
    "full": "Netrunner Glitch",
    "gen": "Glitch",
    "acc": "Glitch",
    "dat": "Glitch",
    "world": "cyber",
    "hp": 26,
    "dmg": 2,
    "mental": 5,
    "mana": 6,
    "handLimit": 4,
    "artifactLimit": 999,
    "passive": "If his ability hand is empty, he returns two cards without spending an action.",
    "shieldCap": 5,
    "text": "Netrunner Glitch",
    "abilities": [
      {
        "id": "vzlom",
        "name": "Protocol Hack",
        "cost": 2,
        "target": true,
        "freeAction": true,
        "desc": "The target discards 1 ability, removes 1 energy",
        "ops": [
          {
            "t": "discardAbility",
            "who": "target",
            "n": 1
          },
          {
            "t": "energy",
            "who": "target",
            "n": -1
          }
        ]
      },
      {
        "id": "faervol",
        "name": "Firewall",
        "cost": 2,
        "desc": "Gives 3 shield",
        "ops": [
          {
            "t": "shield",
            "n": 3,
            "punishAll": 1
          }
        ]
      },
      {
        "id": "peregruzka",
        "name": "Overload",
        "cost": 3,
        "target": true,
        "desc": "Deals 5 damage to the chosen target, removes 2 mental",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 5
          },
          {
            "t": "mental",
            "who": "target",
            "n": -2
          }
        ]
      },
      {
        "id": "virus",
        "name": "Digital Infection",
        "cost": 2,
        "target": true,
        "freeAction": true,
        "desc": "The target cannot use artifacts, the target cannot use abilities",
        "ops": [
          {
            "t": "noArtifacts",
            "who": "target"
          },
          {
            "t": "noAbilities",
            "who": "target"
          }
        ]
      },
      {
        "id": "ddos",
        "name": "DDoS Attack",
        "cost": 3,
        "desc": "Deals 4 damage to all opponents, removes 2 energy",
        "ops": [
          {
            "t": "dmg",
            "who": "others",
            "n": 4
          },
          {
            "t": "energy",
            "who": "others",
            "n": -2
          }
        ]
      },
      {
        "id": "podmena",
        "name": "Swap",
        "cost": 1,
        "target": true,
        "freeAction": true,
        "chooseTargetDiscard": true,
        "desc": "The target discards 1 artifact, reveals the target's hand",
        "ops": [
          {
            "t": "discardArtifact",
            "who": "target"
          },
          {
            "t": "look",
            "who": "target"
          }
        ]
      },
      {
        "id": "perezagruzka",
        "name": "Emergency Reboot",
        "cost": 2,
        "desc": "Clears negative effects and skips, restores 4 energy",
        "ops": [
          {
            "t": "purge",
            "all": true
          },
          {
            "t": "energy",
            "who": "self",
            "n": 4
          }
        ]
      },
      {
        "id": "sboi",
        "name": "System Failure",
        "cost": 4,
        "desc": "Deals 3 damage to all opponents, grants 1 extra action",
        "ops": [
          {
            "t": "dmg",
            "who": "others",
            "n": 3
          },
          {
            "t": "extraAction",
            "n": 1
          }
        ]
      }
    ]
  },
  {
    "id": "borya",
    "name": "Borya",
    "full": "Drunkard Wizard \"Borya Zalivnoy\"",
    "gen": "Borya",
    "acc": "Borya",
    "dat": "Borya",
    "world": "earth404",
    "hp": 26,
    "dmg": 1,
    "mental": 5,
    "mana": 5,
    "handLimit": 4,
    "artifactLimit": 999,
    "passive": "His normal attack is one point weaker. When he is two energy short, he adds one point to normal attack damage. When he is four short, he adds one more, but also takes one point more damage from any source.",
    "shieldCap": 5,
    "text": "Drunkard Wizard \"Borya Zalivnoy\"",
    "abilities": [
      {
        "id": "peregar",
        "name": "Fiery Fumes",
        "cost": 2,
        "target": true,
        "desc": "Deals 3 damage to the chosen target, applies 2 delayed damage until the end of the target's turn",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 3
          },
          {
            "t": "dot",
            "who": "target",
            "n": 2
          }
        ]
      },
      {
        "id": "barrier",
        "name": "Boozy Barrier",
        "cost": 2,
        "desc": "Gives 5 shield; while it holds, a directed attack against you deals 1 damage to the attacker (area damage does not trigger it)",
        "ops": [
          {
            "t": "shield",
            "n": 5,
            "retal": 1
          }
        ]
      },
      {
        "id": "zakuska",
        "name": "Snack",
        "cost": 1,
        "needArtifacts": 2,
        "chooseDiscard": true,
        "chooseDiscardCount": 2,
        "freeAction": true,
        "desc": "Discards 2 artifacts, restores 5 health, restores 2 mental",
        "ops": [
          {
            "t": "discardArtifact",
            "who": "self",
            "n": 2
          },
          {
            "t": "heal",
            "who": "self",
            "n": 5
          },
          {
            "t": "mental",
            "who": "self",
            "n": 2
          }
        ]
      },
      {
        "id": "pyanaya",
        "name": "Drunken Trajectory",
        "cost": 2,
        "reaction": true,
        "manual": true,
        "target": true,
        "reflectLast": true,
        "freeAction": true,
        "desc": "Reaction: when taking lethal damage, cancels it; on your turn you can use it manually: choose whose last hit to cancel — restore the health and shield it took (and the shield card if the shield was broken), then direct the full hit at another chosen target.",
        "ops": [
          {
            "t": "reflectLast"
          }
        ]
      },
      {
        "id": "tost",
        "name": "Toast to Health",
        "cost": 2,
        "target": true,
        "desc": "Restores 4 health, restores 2 health to the chosen player",
        "ops": [
          {
            "t": "heal",
            "who": "self",
            "n": 4
          },
          {
            "t": "heal",
            "who": "target",
            "n": 2
          }
        ]
      },
      {
        "id": "draka",
        "name": "Brawl with a Pole",
        "cost": 2,
        "desc": "Deals 5 damage to both neighbours, deals 2 damage to itself",
        "ops": [
          {
            "t": "dmg",
            "who": "neighbors",
            "n": 5
          },
          {
            "t": "dmg",
            "who": "self",
            "n": 2,
            "pierce": true
          }
        ]
      },
      {
        "id": "sindrom",
        "name": "Hangover Syndrome",
        "cost": 3,
        "target": true,
        "desc": "Deals 4 damage to the chosen target, removes 3 mental",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 4
          },
          {
            "t": "mental",
            "who": "target",
            "n": -3
          }
        ]
      },
      {
        "id": "vihr",
        "name": "Binge Whirlwind",
        "cost": 4,
        "desc": "Deals 4 damage to all opponents, restores 3 energy",
        "ops": [
          {
            "t": "dmg",
            "who": "others",
            "n": 4
          },
          {
            "t": "energy",
            "who": "self",
            "n": 3
          }
        ]
      }
    ]
  },
  {
    "id": "lyusya",
    "name": "Lyusya",
    "full": "Apocalypse Influencer Lyusya Boom",
    "gen": "Lyusya",
    "acc": "Lyusya",
    "dat": "Lyusya",
    "world": "earth404",
    "hp": 26,
    "dmg": 2,
    "mental": 5,
    "mana": 5,
    "handLimit": 4,
    "artifactLimit": 999,
    "passive": "After dealing damage to two or more targets in one action, she takes one artifact.",
    "shieldCap": 6,
    "text": "Apocalypse Influencer Lyusya Boom",
    "abilities": [
      {
        "id": "strim",
        "name": "Million-Viewer Stream",
        "cost": 2,
        "freeAction": true,
        "desc": "Removes 3 energy, removes 2 mental",
        "ops": [
          {
            "t": "energy",
            "who": "others",
            "n": -3
          },
          {
            "t": "mental",
            "who": "others",
            "n": -2
          }
        ]
      },
      {
        "id": "hayp",
        "name": "Hype Explosion",
        "cost": 3,
        "target": true,
        "desc": "Deals 4 damage to the chosen target, the target cannot attack",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 4
          },
          {
            "t": "noAttack",
            "who": "target"
          }
        ]
      },
      {
        "id": "donat",
        "name": "Donation Shield",
        "cost": 2,
        "desc": "Gives 6 shield if holding 4 artifacts or more, otherwise 3",
        "ops": [
          {
            "t": "shield",
            "n": 6,
            "lessIfFewArtifacts": 3,
            "richAt": 4
          }
        ]
      },
      {
        "id": "klikbeyt",
        "name": "Clickbait",
        "cost": 1,
        "target": true,
        "desc": "The target must attack a neighbour, but not you",
        "ops": [
          {
            "t": "attackNeighbor",
            "who": "target"
          }
        ]
      },
      {
        "id": "toksich",
        "name": "Toxic Comment",
        "cost": 2,
        "target": true,
        "desc": "Deals 2 damage to the chosen target, removes 2 mental, removes 2 energy",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 2
          },
          {
            "t": "mental",
            "who": "target",
            "n": -2
          },
          {
            "t": "energy",
            "who": "target",
            "n": -2
          }
        ]
      },
      {
        "id": "raspakovka",
        "name": "Stream Unboxing",
        "cost": 1,
        "freeAction": true,
        "requireArtifacts": 1,
        "chooseDiscard": true,
        "desc": "Discards 1 artifact, draws 3 artifacts from the top of the deck; requires at least 1 artifact in hand",
        "ops": [
          {
            "t": "discardArtifact",
            "who": "self"
          },
          {
            "t": "drawArtifact",
            "n": 3
          }
        ]
      },
      {
        "id": "ohota",
        "name": "Like Hunt",
        "cost": 2,
        "desc": "Deals 2 damage to all opponents, restores health equal to the damage dealt",
        "ops": [
          {
            "t": "dmg",
            "who": "others",
            "n": 2,
            "leech": true
          }
        ]
      },
      {
        "id": "otmena",
        "name": "Live Cancellation",
        "cost": 4,
        "target": true,
        "desc": "Deals 5 damage to the chosen target, sets the target mental to zero, the target discards half of its artifacts, rounded up",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 5
          },
          {
            "t": "mental",
            "who": "target",
            "n": -99
          },
          {
            "t": "discardHalfArtifacts",
            "who": "target"
          }
        ]
      }
    ]
  },
  {
    "id": "grigori",
    "name": "Grigori",
    "full": "President of Superhumanity Grigory the Great",
    "gen": "Grigori",
    "acc": "Grigori",
    "dat": "Grigori",
    "world": "earth404",
    "hp": 27,
    "dmg": 1,
    "mental": 6,
    "mana": 5,
    "handLimit": 4,
    "artifactLimit": 999,
    "passive": "With three artifacts in hand he adds one point to basic attack damage, with four he increases healing by one.",
    "shieldCap": 5,
    "text": "President of Superhumanity Grigory the Great",
    "abilities": [
      {
        "id": "pomoshch",
        "name": "Humanitarian Aid",
        "cost": 1,
        "desc": "Restores 4 health, restores 1 health to all opponents",
        "ops": [
          {
            "t": "heal",
            "who": "self",
            "n": 4
          },
          {
            "t": "heal",
            "who": "others",
            "n": 1
          }
        ]
      },
      {
        "id": "nalog",
        "name": "Aggression Tax",
        "cost": 2,
        "desc": "",
        "ops": [
          {
            "t": "taxAll"
          }
        ]
      },
      {
        "id": "mirny",
        "name": "Peace Treaty",
        "cost": 1,
        "target": true,
        "freeAction": true,
        "desc": "The target cannot attack you with a normal attack until the end of its next turn, you cannot attack the target with a normal attack on your next turn",
        "ops": [
          {
            "t": "noAttackAt",
            "who": "target"
          },
          {
            "t": "mirrorRestrict",
            "who": "target"
          }
        ]
      },
      {
        "id": "sankcii",
        "name": "Sanctions Package",
        "cost": 2,
        "target": true,
        "desc": "Deals 1 damage to the chosen target, removes 2 mental, removes 2 energy, the target cannot use artifacts, the target cannot take artifacts from the deck",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 1
          },
          {
            "t": "mental",
            "who": "target",
            "n": -2
          },
          {
            "t": "energy",
            "who": "target",
            "n": -2
          },
          {
            "t": "noArtifacts",
            "who": "target"
          },
          {
            "t": "noTakeArtifacts",
            "who": "target"
          }
        ]
      },
      {
        "id": "byurokrat",
        "name": "Bureaucratic Hell",
        "cost": 2,
        "target": true,
        "desc": "The target discards an ability and an artifact, or takes 5 damage if it has none",
        "ops": [
          {
            "t": "discardOrDamage",
            "who": "target",
            "n": 5
          }
        ]
      },
      {
        "id": "prinuzhdenie",
        "name": "Peace Enforcement",
        "cost": 4,
        "target": true,
        "desc": "The target skips its next turn, deals damage equal to the health difference, up to 8",
        "ops": [
          {
            "t": "skip",
            "who": "target",
            "forceByDamage": true
          },
          {
            "t": "dmgDiff",
            "who": "target",
            "max": 8
          }
        ]
      },
      {
        "id": "raspil",
        "name": "Budget Skimming",
        "cost": 1,
        "desc": "Discards 1 artifact, restores 4 energy, restores 2 mental, restores 2 health",
        "ops": [
          {
            "t": "discardArtifact",
            "who": "self"
          },
          {
            "t": "energy",
            "who": "self",
            "n": 4
          },
          {
            "t": "mental",
            "who": "self",
            "n": 2
          },
          {
            "t": "heal",
            "who": "self",
            "n": 2
          }
        ],
        "chooseDiscard": true
      },
      {
        "id": "ukaz",
        "name": "Restrictive Decree",
        "cost": 3,
        "freeAction": true,
        "desc": "Forbids abilities from 2 energy and artifacts from 2 mental",
        "ops": [
          {
            "t": "forbidBig",
            "abilityMin": 2,
            "artifactMin": 2
          }
        ]
      }
    ]
  },
  {
    "id": "mag",
    "name": "Mednus",
    "full": "Mad Mage Mednus",
    "gen": "Mednus",
    "acc": "Mednus",
    "dat": "Mednus",
    "world": "fantasy",
    "hp": 26,
    "dmg": 1,
    "mental": 5,
    "mana": 8,
    "handLimit": 5,
    "artifactLimit": 999,
    "passive": "Exchanging an artifact gives both energy and an ability under the usual rules.",
    "shieldCap": 5,
    "text": "Mad Mage Mednus",
    "abilities": [
      {
        "id": "vspyshka",
        "name": "Abyss Flash",
        "cost": 2,
        "target": true,
        "desc": "Deals 5 damage to the chosen target, deals 2 damage to itself",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 5
          },
          {
            "t": "dmg",
            "who": "self",
            "n": 2,
            "pierce": true
          }
        ]
      },
      {
        "id": "haos",
        "name": "Chaotic Spell",
        "cost": 2,
        "desc": "Choose one: deals 3 damage to all opponents; or restores 5 health; or restores 3 energy",
        "modes": [
          {
            "label": "deals 3 damage to all opponents",
            "cost": 2,
            "ops": [
              {
                "t": "dmg",
                "who": "others",
                "n": 3
              }
            ]
          },
          {
            "label": "restores 5 health to yourself",
            "cost": 2,
            "ops": [
              {
                "t": "heal",
                "who": "self",
                "n": 5
              }
            ]
          },
          {
            "label": "restores 3 energy to yourself",
            "cost": 0,
            "ops": [
              {
                "t": "energy",
                "who": "self",
                "n": 3
              }
            ]
          }
        ]
      },
      {
        "id": "illyuzii",
        "name": "Summon Illusions",
        "cost": 1,
        "desc": "Gives 4 shield",
        "ops": [
          {
            "t": "shield",
            "n": 4
          }
        ]
      },
      {
        "id": "razryv",
        "name": "Reality Rift",
        "cost": 4,
        "desc": "Deals 4 damage to all opponents, grants 1 extra action",
        "ops": [
          {
            "t": "dmg",
            "who": "others",
            "n": 4
          },
          {
            "t": "extraAction"
          }
        ]
      },
      {
        "id": "mutaciya",
        "name": "Mutation",
        "cost": 2,
        "freeAction": true,
        "desc": "Choose one: ; or ",
        "modes": [
          {
            "label": "on yourself",
            "cost": 2,
            "ops": [
              {
                "t": "mutate",
                "who": "self"
              }
            ]
          },
          {
            "label": "on a target",
            "cost": 2,
            "target": true,
            "ops": [
              {
                "t": "mutate",
                "who": "target"
              }
            ]
          }
        ]
      },
      {
        "id": "proryv",
        "name": "Scientific Breakthrough",
        "cost": 0,
        "freeAction": true,
        "desc": "Restores 2 energy, restores 2 mental",
        "ops": [
          {
            "t": "energy",
            "who": "self",
            "n": 2
          },
          {
            "t": "mental",
            "who": "self",
            "n": 2
          }
        ]
      },
      {
        "id": "porcha",
        "name": "Hex",
        "cost": 3,
        "target": true,
        "desc": "Deals 4 damage to the chosen target, the target discards 2 abilities",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 4
          },
          {
            "t": "discardAbility",
            "who": "target",
            "n": 2
          }
        ]
      },
      {
        "id": "singulyarnost",
        "name": "Singularity Overload",
        "cost": 4,
        "target": true,
        "desc": "Deals 7 damage to the chosen target, deals 2 damage to all opponents except the target, deals 2 damage to itself",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 7
          },
          {
            "t": "dmg",
            "who": "othersNotTarget",
            "n": 2
          },
          {
            "t": "dmg",
            "who": "self",
            "n": 2,
            "pierce": true
          }
        ]
      }
    ]
  },
  {
    "id": "grog",
    "name": "Grog",
    "full": "Troll Berserker Grog",
    "gen": "Grog",
    "acc": "Grog",
    "dat": "Grog",
    "world": "fantasy",
    "hp": 25,
    "dmg": 2,
    "mental": 3,
    "mana": 3,
    "handLimit": 3,
    "artifactLimit": 999,
    "passive": "At eleven health or less, he receives one point more healing; at seven or less, he deals one point more damage.",
    "shieldCap": 5,
    "text": "Troll Berserker Grog",
    "abilities": [
      {
        "id": "regeneraciya",
        "name": "Troll Regeneration",
        "cost": 2,
        "desc": "Restores 4 health, and 8 at 14 health or less",
        "ops": [
          {
            "t": "heal",
            "who": "self",
            "n": 4,
            "lowHp": 14,
            "lowN": 8
          }
        ]
      },
      {
        "id": "krovavaya",
        "name": "Blood Frenzy",
        "cost": 1,
        "desc": "Deals 2 damage to itself, adds 3 to the damage of its next attack",
        "ops": [
          {
            "t": "dmg",
            "who": "self",
            "n": 2,
            "pierce": true
          },
          {
            "t": "buff",
            "n": 3,
            "anyTarget": true
          }
        ]
      },
      {
        "id": "okamenenie",
        "name": "Stone Skin",
        "cost": 1,
        "desc": "Gives 5 shield",
        "ops": [
          {
            "t": "shield",
            "n": 5,
            "reduce": 1
          }
        ]
      },
      {
        "id": "razmashistyi",
        "name": "Wide Club Swing",
        "cost": 2,
        "desc": "Deals 4 damage to all opponents",
        "ops": [
          {
            "t": "dmg",
            "who": "others",
            "n": 4
          }
        ]
      },
      {
        "id": "rev",
        "name": "Spiteful Roar",
        "cost": 2,
        "target": true,
        "desc": "The target must hit you with a normal attack, its damage is reduced by 1 until the end of its turn; during that attack you deal it 4 damage",
        "ops": [
          {
            "t": "taunt",
            "who": "target",
            "n": 4
          }
        ]
      },
      {
        "id": "prevozmoganie",
        "name": "Overcoming Pain",
        "cost": 1,
        "freeAction": true,
        "desc": "Clears negative effects and skips, reduces incoming damage by 3 for 1 turn",
        "ops": [
          {
            "t": "purge",
            "all": true
          },
          {
            "t": "dmgReduce",
            "n": 3
          }
        ]
      },
      {
        "id": "kus",
        "name": "Hungry Chomp",
        "cost": 2,
        "target": true,
        "desc": "Deals 3 damage to the chosen target, restores 3 health, steals 1 artifact",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 3
          },
          {
            "t": "heal",
            "who": "self",
            "n": 3
          },
          {
            "t": "stealArtifact",
            "who": "target",
            "n": 1
          }
        ]
      },
      {
        "id": "razh",
        "name": "Deadly Fury",
        "cost": 3,
        "target": true,
        "desc": "Deals 3 damage plus one for every 4 health it is missing",
        "ops": [
          {
            "t": "dmgMissing",
            "who": "target",
            "base": 3,
            "per": 4
          }
        ]
      }
    ]
  },
  {
    "id": "zhulien",
    "name": "Julien",
    "full": "Thief-Aristocrat \"Julien\"",
    "gen": "Julien",
    "acc": "Julien",
    "dat": "Julien",
    "world": "fantasy",
    "hp": 25,
    "dmg": 3,
    "mental": 5,
    "mana": 5,
    "handLimit": 4,
    "artifactLimit": 999,
    "passive": "With a normal attack, he can steal one artifact instead of striking.",
    "shieldCap": 5,
    "text": "Thief-Aristocrat \"Julien\"",
    "abilities": [
      {
        "id": "lovkost",
        "name": "Sleight of Hand",
        "cost": 2,
        "freeAction": true,
        "desc": "Steals 1 artifact from each opponent",
        "ops": [
          {
            "t": "stealArtifact",
            "who": "others",
            "n": 1
          }
        ]
      },
      {
        "id": "ispodtishka",
        "name": "Sneak Attack",
        "cost": 3,
        "target": true,
        "desc": "Deals 3 damage through the shield and 2 damage to the shield. If the target has no shield, deals 5 damage to it",
        "ops": [
          {
            "t": "shieldBreaker",
            "who": "target",
            "through": 3,
            "toShield": 2,
            "plain": 5
          }
        ]
      },
      {
        "id": "parirovanie",
        "name": "Rapier Parry",
        "cost": 1,
        "reaction": true,
        "manual": true,
        "target": true,
        "freeAction": true,
        "undoLastReturn": true,
        "desc": "Reaction: when taking lethal damage, cancels it and returns the damage to the attacker; on your turn you can use it manually: choose a player who damaged you, return their last hit to them in full, and restore the health and shield it took (and the shield card if the shield was broken).",
        "ops": [
          {
            "t": "undoLastReturn"
          }
        ]
      },
      {
        "id": "dymovaya",
        "name": "Smoke Bomb",
        "cost": 2,
        "freeAction": true,
        "desc": "Clears negative effects and skips",
        "ops": [
          {
            "t": "purge",
            "all": true
          },
          {
            "t": "smoke"
          }
        ]
      },
      {
        "id": "igla",
        "name": "Poisoned Needle",
        "cost": 2,
        "target": true,
        "desc": "Deals 2 damage to the chosen target, applies 3 delayed damage until the end of the target's turn",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 2
          },
          {
            "t": "dot",
            "who": "target",
            "n": 3
          }
        ]
      },
      {
        "id": "podmena",
        "name": "Swap",
        "cost": 1,
        "target": true,
        "requireArtifacts": 1,
        "chooseDiscard": true,
        "freeAction": true,
        "desc": "Discards 1 artifact, steals 2 artifacts; requires at least 1 artifact in hand",
        "ops": [
          {
            "t": "discardArtifact",
            "who": "self"
          },
          {
            "t": "stealArtifact",
            "who": "target",
            "n": 2
          }
        ]
      },
      {
        "id": "luk",
        "name": "Bow Shot",
        "cost": 4,
        "target": true,
        "desc": "Deals 8 damage to the chosen target",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 8
          }
        ]
      },
      {
        "id": "grabezh",
        "name": "Noble Robbery",
        "cost": 3,
        "target": true,
        "desc": "Deals 3 damage to the chosen target, restores health equal to the damage dealt, steals up to 3 mental from the target, steals up to 3 energy from the target",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 3,
            "leech": true
          },
          {
            "t": "stealMental",
            "who": "target",
            "n": 3
          },
          {
            "t": "stealEnergy",
            "who": "target",
            "n": 3
          }
        ]
      }
    ]
  },
  {
    "id": "omnis",
    "name": "Omnis",
    "full": "Intellect Sphere Omnis",
    "gen": "Omnis",
    "acc": "Omnis",
    "dat": "Omnis",
    "world": "space",
    "hp": 25,
    "dmg": 1,
    "mental": 6,
    "mana": 6,
    "handLimit": 5,
    "artifactLimit": 999,
    "passive": "Artifacts from other worlds cost one mental less.",
    "shieldCap": 5,
    "text": "Intellect Sphere Omnis",
    "abilities": [
      {
        "id": "scan",
        "name": "Analytical Scan",
        "cost": 1,
        "target": true,
        "desc": "Removes 2 mental, reveals the target's hand, marks the target: until the end of your next turn, area damage grants an extra action that can only be spent on the scanned target",
        "ops": [
          {
            "t": "mental",
            "who": "target",
            "n": -2
          },
          {
            "t": "look",
            "who": "target"
          },
          {
            "t": "scanMark",
            "who": "target"
          }
        ]
      },
      {
        "id": "pole",
        "name": "Force Field",
        "cost": 2,
        "desc": "Gives 5 shield",
        "ops": [
          {
            "t": "shield",
            "n": 5
          }
        ]
      },
      {
        "id": "deinteg",
        "name": "Disintegration",
        "cost": 4,
        "target": true,
        "desc": "Deals 6 damage to the chosen target",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 6,
            "pierce": true
          }
        ]
      },
      {
        "id": "peregruzka",
        "name": "Overload",
        "cost": 2,
        "target": true,
        "freeAction": true,
        "desc": "The target skips its next turn",
        "ops": [
          {
            "t": "skip",
            "who": "target"
          }
        ]
      },
      {
        "id": "pereliv",
        "name": "Energy Overflow",
        "cost": 0,
        "freeAction": true,
        "desc": "Choose one: removes 2 mental, restores 3 energy; or removes 2 energy, restores 3 mental",
        "modes": [
          {
            "label": "restores 3 energy for 2 mental",
            "cost": 0,
            "ops": [
              {
                "t": "mental",
                "who": "self",
                "n": -2
              },
              {
                "t": "energy",
                "who": "self",
                "n": 3
              }
            ]
          },
          {
            "label": "restores 3 mental for 2 energy",
            "cost": 0,
            "ops": [
              {
                "t": "energy",
                "who": "self",
                "n": -2
              },
              {
                "t": "mental",
                "who": "self",
                "n": 3
              }
            ]
          }
        ]
      },
      {
        "id": "fazovyi",
        "name": "Phase Shift",
        "cost": 2,
        "reaction": true,
        "manual": true,
        "target": true,
        "cancelLast": true,
        "freeAction": true,
        "desc": "Reaction: when taking lethal damage, cancels it; on your turn you can use it manually: choose a player who damaged you and cancel their last hit, restoring the health and shield it took (and the shield card if the shield was broken).",
        "ops": [
          {
            "t": "cancelLast"
          }
        ]
      },
      {
        "id": "turel",
        "name": "Plasma Turret",
        "cost": 3,
        "desc": "Deals 5 damage to both neighbours",
        "ops": [
          {
            "t": "dmg",
            "who": "neighbors",
            "n": 5
          }
        ]
      },
      {
        "id": "veroyatnosti",
        "name": "Probability Calculation",
        "cost": 1,
        "freeAction": true,
        "desc": "Looks at the top 3 cards of the artifact deck and takes 2, the rest stay in the deck",
        "ops": [
          {
            "t": "chooseFromDeck",
            "n": 3,
            "take": 2
          }
        ]
      }
    ]
  },
  {
    "id": "heil",
    "name": "Heil",
    "full": "Dreadnought Commander \"Vars Hale\"",
    "gen": "Heil",
    "acc": "Heil",
    "dat": "Heil",
    "world": "space",
    "hp": 27,
    "dmg": 1,
    "mental": 5,
    "mana": 5,
    "handLimit": 4,
    "artifactLimit": 999,
    "passive": "Stacks up to two shield cards, up to ten points in total.",
    "shieldCap": 10,
    "text": "Dreadnought Commander \"Vars Hale\"",
    "abilities": [
      {
        "id": "orbital",
        "name": "Orbital Salvo",
        "cost": 4,
        "desc": "Deals 6 damage to all opponents",
        "ops": [
          {
            "t": "dmg",
            "who": "others",
            "n": 6
          }
        ]
      },
      {
        "id": "perenapravlenie",
        "name": "Shield Redirection",
        "cost": 2,
        "desc": "Gives 7 shield",
        "ops": [
          {
            "t": "shield",
            "n": 7
          }
        ]
      },
      {
        "id": "protivooskol",
        "name": "Anti-Shrapnel Protocol",
        "cost": 2,
        "freeAction": true,
        "desc": "Reduces incoming damage by 4 for 2 turn",
        "ops": [
          {
            "t": "dmgReduce",
            "n": 4,
            "turns": 2
          }
        ]
      },
      {
        "id": "perehvatchik",
        "name": "Onboard Interceptor",
        "cost": 1,
        "target": true,
        "freeAction": true,
        "desc": "The target cannot attack you with a normal attack until the end of its next turn",
        "ops": [
          {
            "t": "noAttackAt",
            "who": "target"
          }
        ]
      },
      {
        "id": "taran",
        "name": "Energy Ram",
        "cost": 2,
        "target": true,
        "desc": "Deals 2 damage through the shield and 3 damage to the shield. If the target has no shield, deals 3 damage to it",
        "ops": [
          {
            "t": "shieldBreaker",
            "who": "target",
            "through": 2,
            "toShield": 3,
            "plain": 3
          }
        ]
      },
      {
        "id": "peregruppirovka",
        "name": "Tactical Regroup",
        "cost": 1,
        "desc": "Clears negative effects and skips, restores 5 health",
        "ops": [
          {
            "t": "purge"
          },
          {
            "t": "heal",
            "who": "self",
            "n": 5
          }
        ]
      },
      {
        "id": "veer",
        "name": "Turret Fan Salvo",
        "cost": 2,
        "desc": "Deals 3 damage to both neighbours",
        "ops": [
          {
            "t": "dmg",
            "who": "neighbors",
            "n": 3
          }
        ]
      },
      {
        "id": "reaktor",
        "name": "Dreadnought Backup Reactor",
        "cost": 0,
        "freeAction": true,
        "desc": "Restores 3 mental, restores 3 energy",
        "ops": [
          {
            "t": "mental",
            "who": "self",
            "n": 3
          },
          {
            "t": "energy",
            "who": "self",
            "n": 3
          }
        ]
      }
    ]
  },
  {
    "id": "etkora",
    "name": "Et'Kora",
    "full": "Xenomorph Psion Et’Kora",
    "gen": "Et'Kora",
    "acc": "Et'Kora",
    "dat": "Et'Kora",
    "world": "space",
    "hp": 26,
    "dmg": 1,
    "mental": 5,
    "mana": 8,
    "handLimit": 5,
    "artifactLimit": 999,
    "passive": "Stolen abilities cost one energy less.",
    "shieldCap": 5,
    "text": "Xenomorph Psion Et’Kora",
    "abilities": [
      {
        "id": "psi",
        "name": "Psychic Surge",
        "cost": 2,
        "target": true,
        "desc": "Removes 3 mental, deals 2 damage to the chosen target, steals 1 ability",
        "ops": [
          {
            "t": "mental",
            "who": "target",
            "n": -3
          },
          {
            "t": "dmg",
            "who": "target",
            "n": 2
          },
          {
            "t": "stealAbility",
            "who": "target",
            "n": 1
          }
        ]
      },
      {
        "id": "boli",
        "name": "Illusion of Pain",
        "cost": 3,
        "target": true,
        "desc": "The target skips its next turn, deals 3 damage to the chosen target",
        "ops": [
          {
            "t": "skip",
            "who": "target",
            "forceByDamage": true
          },
          {
            "t": "dmg",
            "who": "target",
            "n": 3
          }
        ]
      },
      {
        "id": "klinok",
        "name": "Mental Blade",
        "cost": 2,
        "target": true,
        "desc": "Deals 4 damage to the chosen target",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 4,
            "pierce": true
          }
        ]
      },
      {
        "id": "volna",
        "name": "Wave of Terror",
        "cost": 4,
        "desc": "Deals 3 damage to all opponents, removes 1 energy, removes 1 mental, steals 1 ability from each opponent",
        "ops": [
          {
            "t": "dmg",
            "who": "others",
            "n": 3
          },
          {
            "t": "energy",
            "who": "others",
            "n": -1
          },
          {
            "t": "mental",
            "who": "others",
            "n": -1
          },
          {
            "t": "stealAbility",
            "who": "others",
            "n": 1
          }
        ]
      },
      {
        "id": "kontrol",
        "name": "Mind Control",
        "cost": 3,
        "target": true,
        "desc": "Choose one: the chosen player hits another one for 2 more; or deals 3 damage to the chosen target, steals 1 ability, steals 1 artifact",
        "modes": [
          {
            "label": "the target hits anyone",
            "cost": 3,
            "target": true,
            "ops": [
              {
                "t": "puppet",
                "who": "target",
                "bonus": 2
              }
            ]
          },
          {
            "label": "deals 3 damage and steals an ability with an artifact",
            "cost": 3,
            "target": true,
            "ops": [
              {
                "t": "dmg",
                "who": "target",
                "n": 3
              },
              {
                "t": "stealAbility",
                "who": "target",
                "n": 1
              },
              {
                "t": "stealArtifact",
                "who": "target",
                "n": 1
              }
            ]
          }
        ],
        "choosePuppet": true
      },
      {
        "id": "bronya",
        "name": "Psychic Armor",
        "cost": 1,
        "desc": "Gives 4 shield",
        "ops": [
          {
            "t": "shield",
            "n": 4
          }
        ]
      },
      {
        "id": "pozhiranie",
        "name": "Thought Devour",
        "cost": 3,
        "target": true,
        "desc": "Deals 4 damage to the chosen target, restores 3 health, steals 2 abilities",
        "ops": [
          {
            "t": "dmg",
            "who": "target",
            "n": 4
          },
          {
            "t": "heal",
            "who": "self",
            "n": 3
          },
          {
            "t": "stealAbility",
            "who": "target",
            "n": 2
          }
        ]
      },
      {
        "id": "psihkoz",
        "name": "Mass Psychosis",
        "cost": 4,
        "desc": "All other players must attack the chosen target",
        "ops": [
          {
            "t": "massControl"
          }
        ]
      }
    ]
  }
];

var ARTIFACTS = [
  {
    "id": "klinok",
    "name": "Blade of Dawn",
    "world": "fantasy",
    "cost": 2,
    "trade": 2,
    "desc": "Deals 4 damage to the chosen target",
    "ops": [
      {
        "t": "dmg",
        "who": "target",
        "n": 4
      }
    ],
    "target": true
  },
  {
    "id": "shchit_drevnih",
    "name": "Shield of the Ancients",
    "world": "fantasy",
    "cost": 2,
    "trade": 2,
    "desc": "Gives 5 shield",
    "ops": [
      {
        "t": "shield",
        "n": 5,
        "forever": true
      }
    ]
  },
  {
    "id": "eliksir",
    "name": "Healing Elixir",
    "world": "fantasy",
    "cost": 2,
    "trade": 2,
    "desc": "Restores 5 health",
    "ops": [
      {
        "t": "heal",
        "who": "self",
        "n": 5
      }
    ]
  },
  {
    "id": "berserk",
    "name": "Berserker Potion",
    "world": "fantasy",
    "cost": 2,
    "trade": 2,
    "desc": "Adds 2 to the damage of its next attack",
    "ops": [
      {
        "t": "buff",
        "n": 2
      }
    ]
  },
  {
    "id": "svitok",
    "name": "Scroll of Cleansing",
    "world": "fantasy",
    "cost": 1,
    "trade": 1,
    "desc": "Clears negative effects and skips",
    "ops": [
      {
        "t": "purge"
      }
    ]
  },
  {
    "id": "altar",
    "name": "Sacrificial Altar",
    "world": "fantasy",
    "cost": 3,
    "trade": 3,
    "desc": "Deals 5 damage to itself, restores 5 energy, grants 3 extra action",
    "ops": [
      {
        "t": "dmg",
        "who": "self",
        "n": 5,
        "pierce": true
      },
      {
        "t": "energy",
        "who": "self",
        "n": 5
      },
      {
        "t": "extraAction",
        "n": 3
      }
    ]
  },
  {
    "id": "roy",
    "name": "Drone Swarm",
    "world": "cyber",
    "cost": 3,
    "trade": 3,
    "desc": "Deals 3 damage to all opponents",
    "ops": [
      {
        "t": "dmg",
        "who": "others",
        "n": 3
      }
    ]
  },
  {
    "id": "energocell",
    "name": "Energy Cell",
    "world": "cyber",
    "cost": 1,
    "trade": 1,
    "desc": "Restores 4 energy",
    "ops": [
      {
        "t": "energy",
        "who": "self",
        "n": 4
      }
    ],
    "freeAction": true
  },
  {
    "id": "zamorozka",
    "name": "Protocol \"Freeze\"",
    "world": "cyber",
    "cost": 2,
    "trade": 2,
    "desc": "The target skips its next turn",
    "ops": [
      {
        "t": "skip",
        "who": "target"
      }
    ],
    "target": true,
    "freeAction": true
  },
  {
    "id": "glushilka",
    "name": "Signal Jammer",
    "world": "cyber",
    "cost": 2,
    "trade": 2,
    "desc": "The target cannot use abilities",
    "ops": [
      {
        "t": "noAbilities",
        "who": "target"
      }
    ],
    "target": true,
    "freeAction": true
  },
  {
    "id": "neyrostim",
    "name": "Neurostimulator",
    "world": "cyber",
    "cost": 2,
    "trade": 2,
    "desc": "Grants 2 extra action",
    "ops": [
      {
        "t": "extraAction",
        "n": 2
      }
    ],
    "mentalCost": 2
  },
  {
    "id": "bekdor",
    "name": "Backdoor",
    "world": "cyber",
    "cost": 2,
    "trade": 2,
    "desc": "Returns 2 abilities from the old discard pile",
    "ops": [
      {
        "t": "returnAbility",
        "n": 2
      }
    ],
    "freeAction": true
  },
  {
    "id": "railgun",
    "name": "Railgun",
    "world": "space",
    "cost": 2,
    "trade": 2,
    "desc": "Deals 4 damage to the chosen target",
    "ops": [
      {
        "t": "dmg",
        "who": "target",
        "n": 4,
        "pierce": true
      }
    ],
    "target": true
  },
  {
    "id": "life",
    "name": "Life Support System",
    "world": "space",
    "cost": 2,
    "trade": 2,
    "desc": "Restores 4 health, restores 3 energy",
    "ops": [
      {
        "t": "heal",
        "who": "self",
        "n": 4
      },
      {
        "t": "energy",
        "who": "self",
        "n": 3
      }
    ]
  },
  {
    "id": "emp",
    "name": "EMP Burst",
    "world": "space",
    "cost": 2,
    "trade": 2,
    "desc": "Removes 2 energy",
    "ops": [
      {
        "t": "energy",
        "who": "others",
        "n": -2
      }
    ],
    "freeAction": true
  },
  {
    "id": "gravitaciya",
    "name": "Gravity Trap",
    "world": "space",
    "cost": 3,
    "trade": 3,
    "desc": "Deals 2 damage to both neighbours",
    "ops": [
      {
        "t": "dmg",
        "who": "neighbors",
        "n": 2
      },
      {
        "t": "noAttackNeighbors"
      }
    ]
  },
  {
    "id": "foton",
    "name": "Photon Barrier",
    "world": "space",
    "cost": 1,
    "trade": 1,
    "desc": "Blocks the next hit completely",
    "ops": [
      {
        "t": "blockNext"
      }
    ],
    "freeAction": true
  },
  {
    "id": "skaner",
    "name": "Orbital Scanner",
    "world": "space",
    "cost": 1,
    "trade": 1,
    "desc": "Looks at the top 3 cards of the artifact deck and takes 1, the rest stay in the deck",
    "ops": [
      {
        "t": "chooseFromDeck",
        "n": 3,
        "take": 1
      }
    ],
    "freeAction": true
  },
  {
    "id": "uvolnenie",
    "name": "Layoff",
    "world": "earth404",
    "cost": 3,
    "trade": 3,
    "desc": "Deals 4 damage to the chosen target, removes 3 energy",
    "ops": [
      {
        "t": "dmg",
        "who": "target",
        "n": 4
      },
      {
        "t": "energy",
        "who": "target",
        "n": -3
      }
    ],
    "target": true
  },
  {
    "id": "autsors",
    "name": "Health Outsourcing",
    "world": "earth404",
    "cost": 2,
    "trade": 2,
    "desc": "Restores 5 health",
    "ops": [
      {
        "t": "heal",
        "who": "self",
        "n": 5
      }
    ]
  },
  {
    "id": "sozvon",
    "name": "Endless Call",
    "world": "earth404",
    "cost": 2,
    "trade": 2,
    "desc": "The target skips its next turn, removes 2 energy",
    "ops": [
      {
        "t": "skip",
        "who": "target"
      },
      {
        "t": "energy",
        "who": "target",
        "n": -2
      }
    ],
    "target": true,
    "freeAction": true
  },
  {
    "id": "dedlayn",
    "name": "Burning Deadline",
    "world": "earth404",
    "cost": 2,
    "trade": 2,
    "desc": "",
    "ops": [
      {
        "t": "dmgBonusArtifacts",
        "who": "target",
        "base": 3,
        "bonus": 2,
        "need": 4
      }
    ],
    "target": true
  },
  {
    "id": "espresso",
    "name": "Double Espresso",
    "world": "earth404",
    "cost": 1,
    "trade": 1,
    "desc": "Restores 3 energy, clears negative effects and skips",
    "ops": [
      {
        "t": "energy",
        "who": "self",
        "n": 3
      },
      {
        "t": "purge"
      }
    ],
    "freeAction": true
  },
  {
    "id": "otzyv",
    "name": "Toxic Review",
    "world": "earth404",
    "cost": 1,
    "trade": 1,
    "desc": "Removes 2 mental, removes 2 energy",
    "ops": [
      {
        "t": "mental",
        "who": "target",
        "n": -2
      },
      {
        "t": "energy",
        "who": "target",
        "n": -2
      },
      {
        "t": "discardIfEmpty",
        "who": "target",
        "n": 2
      }
    ],
    "target": true,
    "freeAction": true
  }
];

module.exports = {
  WORLDS: WORLDS,
  CHARACTERS: CHARACTERS,
  ARTIFACTS: ARTIFACTS
};
