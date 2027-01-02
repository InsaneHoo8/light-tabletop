/* Собрано из game-lab/arena. Не править руками: node game-lab/tools/build-en.mjs */
(function () {
  var defined = {};
  var cache = {};
  function define(name, factory) { defined[name] = factory; }
  function require(name) {
    name = name.replace(/^\.\//, "");
    if (cache[name]) return cache[name].exports;
    if (!defined[name]) throw new Error("No module " + name);
    var module = { exports: {} };
    cache[name] = module;
    defined[name](module, module.exports);
    return module.exports;
  }

  define("cards.js", function (module, exports) {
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
    "passive": "Once per turn, she imposes a one-sided exchange: she swaps one artifact with any player without spending an action.",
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
    "passive": "When he is two energy short, he adds one point to normal attack damage. When he is four short, he adds one more, but also takes one point more damage from any source.",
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
        "freeAction": true,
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
        "freeAction": true,
        "desc": "Removes 2 mental, removes 2 energy, the target cannot use artifacts, the target cannot take artifacts from the deck",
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

  });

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

  define("engine.js", function (module, exports) {
/* Движок «Войны за Сосиску» по актуальным правилам.
   Способности и артефакты описаны операциями (ops), которые исполняет applyOps. */

var D = require('./cards.js');

var MAX_HAND_ARTIFACTS = 99;

function isHumanPlayer(s, idx) {
  if (s && Array.isArray(s.humanIdxs)) return s.humanIdxs.indexOf(idx) >= 0;
  return Boolean(s && s.humanIdx === idx);
}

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
  var count = Math.max(1, Math.min(6, opts.count || 4));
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
    randomTargets: !!opts.randomTargets,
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
    humanIdxs: Array.isArray(opts.humanIdxs) ? opts.humanIdxs.slice() : null,
    pendingSkip: null,
    pendingChoice: null,
    pendingDiscard: null,
    pendingDeck: null,
    forbidOwner: null,
    pendingPsyhoz: null,
    pendingAbility: null,
    pendingPyanaya: null,
    freeActionPending: null,
    antiActionSeq: 0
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
    noAbilityAt: null,
    noAbilityAtArmed: false,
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
    antiMark: null,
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

function pickRemaining(p) {
  return Math.max(0, p.handLimit - nativeHandCount(p));
}

/* Руку каждый игрок собирает сам, без очереди.
   pickOwner возвращает первого, кому ещё есть что взять (старому коду хватает);
   кому именно взять — третий аргумент pickAbility. */
function pickOwner(s) {
  if (s.phase !== 'pick') return -1;
  for (var i = 0; i < s.players.length; i++) {
    if (pickRemaining(s.players[i]) > 0) return i;
  }
  return -1;
}

function pickOptions(s, playerIdx) {
  if (s.phase !== 'pick') return [];
  var who = playerIdx === undefined || playerIdx === null ? pickOwner(s) : playerIdx;
  var p = s.players[who];
  return p ? p.pool.slice() : [];
}

function pickAbility(s, abilityId, playerIdx) {
  if (s.phase !== 'pick') return { ok: false, text: 'Выбор уже закончен.' };
  var who = playerIdx === undefined || playerIdx === null ? pickOwner(s) : playerIdx;
  var p = s.players[who];
  if (!p) return { ok: false, text: 'Некому выбирать.' };
  if (pickRemaining(p) <= 0) return { ok: false, text: 'Рука заполнена.' };
  var idx = -1;
  for (var i = 0; i < p.pool.length; i++) if (p.pool[i].id === abilityId) { idx = i; break; }
  if (idx < 0) return { ok: false, text: 'Такой способности нет в вашем пуле.' };
  var ab = p.pool.splice(idx, 1)[0];
  p.abilities.push(ab);
  if (pickOwner(s) < 0) {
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
      p.shieldCards = hr.cards.map(function (c) { return { value: c.value, source: c.source }; });
      cardBack = true;
    }
  }
  return { healed: healed, shield: shieldAdded, card: cardBack };
}

function noteAntiHit(s, t, attackerIdx, events, kind) {
  kind = kind || 'damage';
  if (attackerIdx === null || attackerIdx === undefined || attackerIdx === t.idx) {
    t.antiChain = [];
    t.antiMark = null;
    return;
  }
  if (!t.antiChain) t.antiChain = [];
  var seq = s.antiActionSeq || 0;
  var mark = t.antiMark;
  if (mark && mark.action === seq && mark.actor === attackerIdx) {
    if (kind === 'skip') {
      if (mark.skip || mark.damage) return;
    } else if (mark.skip) {
      if (!mark.damage) {
        mark.damage = true;
        return;
      }
    }
  }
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
  if (!t.antiMark || t.antiMark.action !== seq || t.antiMark.actor !== attackerIdx) {
    t.antiMark = { action: seq, actor: attackerIdx, skip: false, damage: false };
  }
  if (kind === 'skip') t.antiMark.skip = true;
  else t.antiMark.damage = true;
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
    if (atkP && atkP.buffAll && (opts.attacker !== targetIdx || opts.selfBuff)) dmg = dmg + atkP.buffAll;
    if (atkP && atkP.antiDamage > 0 && (opts.attacker !== targetIdx || opts.selfBuff)) {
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
    /* сканы, наложенные выбывшим, снимаются; скан на самом выбывшем тоже */
    for (var scanDeadI = 0; scanDeadI < s.players.length; scanDeadI++) {
      var scanDeadQ = s.players[scanDeadI];
      if (scanDeadQ.scanOwner === t.idx) {
        scanDeadQ.scanOwner = null;
        scanDeadQ.scanDelay = 0;
        scanDeadQ.scanBonusUsed = false;
        if (t.scanBonusTarget === scanDeadI) t.scanBonusTarget = null;
      }
    }
    if (t.scanOwner !== null && t.scanOwner !== undefined) {
      var scanDeadOwner = s.players[t.scanOwner];
      if (scanDeadOwner && scanDeadOwner.scanBonusTarget === t.idx) scanDeadOwner.scanBonusTarget = null;
      t.scanOwner = null;
      t.scanDelay = 0;
      t.scanBonusUsed = false;
    }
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
  var selfBuffAllowed = actor.charId === 'mag' && !(ctx && ctx.sourceKind === 'artifact');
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
        if (actionBuff > 0 && (op.who !== 'self' || selfBuffAllowed)) opBonusNE = useBuff();
        for (var ne = 0; ne < targets.length; ne++) {
          var tne = s.players[targets[ne]];
          var baseNE = tne.mana === 0 ? (op.zeroN || op.n) : op.n;
          damage(s, targets[ne], baseNE + opBonusNE, events, { attacker: actor.idx, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget', selfBuff: selfBuffAllowed && op.who === 'self' });
        }
        break;
      }

      case 'dmg':
        /* прибавка к урону работает от любого источника: атака, способность, артефакт */
        var opBonus = 0;
        if (actionBuff > 0 && (op.who !== 'self' || selfBuffAllowed)) opBonus = useBuff();
        for (var d = 0; d < targets.length; d++) {
          var amountNow = amount + opBonus;
          var dealt = damage(s, targets[d], amountNow, events, { attacker: actor.idx, pierce: op.pierce, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget', selfBuff: selfBuffAllowed && op.who === 'self' });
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
          damage(s, targets[m], missVal, events, { attacker: actor.idx, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget' });
        }
        break;

      case 'dmgMissingMental':
        var buffMental = useBuff();
        for (var mm = 0; mm < targets.length; mm++) {
          var tm = s.players[targets[mm]];
          var lack = Math.max(0, tm.maxMental - tm.mental);
          var val = Math.min(op.max, lack + op.bonus) + buffMental;
          damage(s, targets[mm], val, events, { attacker: actor.idx, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget' });
        }
        break;

      case 'dmgDiff':
        var buffDiff = useBuff();
        for (var dd = 0; dd < targets.length; dd++) {
          var td = s.players[targets[dd]];
          var diff = td.hp - actor.hp;
          if (diff > 0) {
            damage(s, targets[dd], Math.min(op.max, diff) + buffDiff, events, { attacker: actor.idx, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget' });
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
          damage(s, targets[dba], op.base + dbaBonus + buffArtBonus, events, { attacker: actor.idx, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget' });
        }
        break;

      case 'dmgIfArtifacts':
        /* добавляет урон, если у цели достаточно артефактов */
        var buffArt = useBuff();
        for (var da = 0; da < targets.length; da++) {
          var daTarget = s.players[targets[da]];
          if (daTarget.hand.length >= op.need) {
            damage(s, targets[da], amount + buffArt, events, { attacker: actor.idx, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget' });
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
            damage(s, targets[sb], op.through + breakBonus, events, { attacker: actor.idx, pierce: true, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget' });
            var shieldBonus = breakBonus + (actor.buffAll || 0);
            if (actor.antiDamage > 0 && actor.idx !== targets[sb]) shieldBonus += actor.antiDamage;
            if (tsb.auditBonus > 0 && tsb.auditOwner === actor.idx) shieldBonus += tsb.auditBonus;
            var shieldCut = Math.min(tsb.shield, op.toShield + shieldBonus);
            tsb.shield = Math.max(0, tsb.shield - op.toShield - shieldBonus);
            events.push('Щит ' + tsb.gen + ' срезан на ' + shieldCut + '.');
            clearShieldIfBroken(s, tsb, events, actor.idx);
          } else {
            damage(s, targets[sb], op.plain + breakBonus, events, { attacker: actor.idx, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget' });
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
          damage(s, targets[dh], lost, events, { attacker: actor.idx, pierce: true, drain: true, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget' });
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
        cards.push({
          value: shieldVal,
          source: ctx && ctx.sourceName ? ctx.sourceName : (actor && actor.name ? actor.name : '')
        });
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
        for (var ska = 0; ska < targets.length; ska++) {
          noteAntiHit(s, s.players[targets[ska]], actor.idx, events, 'skip');
        }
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

      case 'noAbilityAt':
        for (var naba = 0; naba < targets.length; naba++) {
          s.players[targets[naba]].noAbilityAt = actor.idx;
          s.players[targets[naba]].noAbilityAtArmed = false;
          events.push(s.players[targets[naba]].name + ' не сможет применять способности против ' + actor.gen + ' до конца своего следующего хода.');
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
            damage(s, targets[dod], op.n, events, { attacker: actor.idx, directed: op.who === 'target', aoe: op.who === 'others' || op.who === 'neighbors' || op.who === 'othersNotTarget' });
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

        if (isHumanPlayer(s, actor.idx)) {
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
        if (isHumanPlayer(s, actor.idx) && bounceTargets.length > 0) {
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
          smkT.scanBonusUsed = true;
          actor.extraActions += 1;
          actor.grantedThisAction = true;
          actor.scanBonusTarget = smkT.idx;
          events.push(smkT.name + ': аналитический скан (наложил ' + actor.name + ').');
          events.push('Аналитический скан: ' + actor.name + ' получает дополнительное действие по цели ' + smkT.name + '.');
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
          taunted.weakened = Math.max(taunted.weakened || 0, 1);
          taunted.weakenTurns = Math.max(taunted.weakenTurns || 0, 1);
          events.push(taunted.name + ' обязан ударить ' + actor.acc + ' обычной атакой: урон снижен на 1 до конца хода, а во время удара он получит ' + tauntDmg + ' урона.');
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

        if (isHumanPlayer(s, actor.idx)) {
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

        if (isHumanPlayer(s, actor.idx)) {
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

  var targetDamageTypes = {
    dmg: 1, dmgNoEnergy: 1, dmgMissing: 1, dmgMissingMental: 1, dmgDiff: 1,
    dmgBonusArtifacts: 1, dmgIfArtifacts: 1, shieldBreaker: 1, discardOrDamage: 1,
    drainHp: 1, dot: 1, taunt: 1
  };
  var dealsDirectedDamage = (def.ops || []).some(function (o) {
    return targetDamageTypes[o.t] && o.who === 'target';
  });

  if (dealsDirectedDamage && picks.target === forbidden) {
    return { ok: false, text: 'Гравитационная ловушка: наносить урон ' + s.players[forbidden].dat + ' нельзя.' };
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

  if (s.randomTargets) return alive[Math.floor(rand(s) * alive.length)];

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

/* когда в новом сбросе собраны все доступные способности персонажа, они возвращаются в старый сброс */
function moveNewDiscardToOld(p, events) {
  var ch = charById(p.charId);
  var total = ch && ch.abilities ? ch.abilities.length : 8;
  var allOtherZonesEmpty = nativeHandCount(p) === 0 && p.pool.length === 0 && p.oldDiscard.length === 0;
  if (total > 0 && (p.newDiscard.length >= total || (p.newDiscard.length > 0 && allOtherZonesEmpty))) {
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
  moveNewDiscardToOld(p, events);

  if (s.phase === 'over') return { ok: false, text: 'Партия окончена.' };

  s.antiActionSeq = (s.antiActionSeq || 0) + 1;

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
  var scanBonusAtStart = p.scanBonusTarget !== null && p.scanBonusTarget !== undefined ? p.scanBonusTarget : null;
  if (p.scanBonusTarget !== null && p.scanBonusTarget !== undefined) {
    var scanBonusP = s.players[p.scanBonusTarget];
    if (!scanBonusP || !scanBonusP.alive) {
      p.scanBonusTarget = null;
    } else if (actionId === 'attack' || actionId === 'ability' || actionId === 'useArtifact') {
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
        return { ok: false, text: 'Бонусное действие скана можно потратить только на направленное действие по отсканированной цели.' };
      }
    }
  }

  if (actionId === 'attack') {
    var forcedTauntAttack = p.tauntDamage > 0 && p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack >= 0 &&
      picks.target !== undefined && picks.target !== null && Number(picks.target) === p.forceAttack;
    if (p.noAttack > 0) {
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
    if (p.restrictArmed && p.restrictTarget !== null && picks.target === p.restrictTarget && !forcedTauntAttack) {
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

    if (ab.choosePuppet && isHumanPlayer(s, p.idx) && (def.ops || []).some(function (o) { return o.t === 'puppet'; })) {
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
    if (needT && p.noAbilityAtArmed && p.noAbilityAt !== null && p.noAbilityAt !== undefined &&
        Number(picks.target) === p.noAbilityAt) {
      return { ok: false, text: 'Подкуп: нельзя применять способности против ' + s.players[p.noAbilityAt].gen + ' до конца хода.' };
    }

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

    if (ab.chooseDiscard && isHumanPlayer(s, p.idx) && p.hand.length > 1) {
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

    if (ab.chooseTargetDiscard && isHumanPlayer(s, p.idx) && picks.target !== undefined && picks.target !== null) {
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
      } else if (isHumanPlayer(s, picks.target)) {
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
  if (p.noAbilityAt !== null && p.noAbilityAt !== undefined) p.noAbilityAtArmed = true;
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
  if (p.noAbilityAtArmed) {
    p.noAbilityAtArmed = false;
    p.noAbilityAt = null;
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

    if (purgeChoice && isHumanPlayer(s, cur.idx)) {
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
  if (alive.length === 1 && s.players.length > 1) {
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
  var weakAbility = weak;
  if (p.noAbilityAtArmed && p.noAbilityAt !== null && p.noAbilityAt !== undefined && weak === p.noAbilityAt) {
    weakAbility = pickWeakest(s, p.idx, p.noAbilityAt);
  }

  if (p.noAttack === 0) {
    var nb = neighbors(s, p.idx);
    for (var i = 0; i < nb.length; i++) {
      if (p.restrictArmed && p.restrictTarget !== null && nb[i] === p.restrictTarget) continue;
      if (p.noAttackAtArmed && p.noAttackAt !== null && nb[i] === p.noAttackAt) continue;
      var t = s.players[nb[i]];
      var eff = s.randomTargets ? (p.dmg + p.buff) : Math.min(t.hp, p.dmg + p.buff);
      var forcedBonus = 0;
      if (p.forceNot !== null && nb[i] === p.forceNot) continue;
      if (p.forceAttack === nb[i]) forcedBonus = 100;
      else if (p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack !== -1 && p.forceAttack !== nb[i]) continue;
      var attackScore = forcedBonus + 0.8 + eff * 1.3;
      if (s.randomTargets) attackScore += rand(s) * 0.01;
      else attackScore += (t.hp <= 4 ? 2 : 0) + (s.round > 30 ? 3 : 0);
      out.push({ action: 'attack', picks: { target: nb[i] }, score: attackScore });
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
      if (needT && weakAbility === null) continue;
      var sc = scoreOps(def.ops || [], s, p, needT ? weakAbility : null);
      var value = sc / Math.sqrt(Math.max(1, cost));
      out.push({
        action: 'ability',
        picks: { ability: j, mode: variants[v].mode, target: needT ? weakAbility : null },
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

  /* скан: бонусное действие только по отсканированной цели */
  if (p.scanBonusTarget !== null && p.scanBonusTarget !== undefined) {
    out = out.filter(function (c) {
      if (c.action === 'attack') return c.picks && Number(c.picks.target) === p.scanBonusTarget;
      if (c.action === 'ability') {
        var scanBotAb = p.abilities[Number(c.picks.ability)];
        if (scanBotAb && scanBotAb.freeAction) return true;
        return c.picks && c.picks.target !== undefined && c.picks.target !== null && Number(c.picks.target) === p.scanBonusTarget;
      }
      if (c.action === 'useArtifact') {
        var scanBotArt = artifactById(p.hand[Number(c.picks.artifact)]);
        if (scanBotArt && scanBotArt.freeAction) return true;
        return c.picks && c.picks.target !== undefined && c.picks.target !== null && Number(c.picks.target) === p.scanBonusTarget;
      }
      return true;
    });
    if (!out.length) out.push({ action: 'pass', picks: {}, score: 1 });
  }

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
  /* Идём по прежнему круговому порядку, но записи человека пропускаем:
     бот добирает руку сразу, не дожидаясь живого игрока. */
  var guard = 0;
  while (s.phase === 'pick' && guard++ < 400) {
    if (s.pickIndex >= s.pickOrder.length) break;
    var who = s.pickOrder[s.pickIndex];
    s.pickIndex++;
    if (who === humanIdx) continue;
    var p = s.players[who];
    if (!p || pickRemaining(p) <= 0) continue;
    var choice = botPickChoice(s, p);
    if (!choice) break;
    var r = pickAbility(s, choice, who);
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

  var EN_RULES = [["^Анти-бутерброд: урон \\+(\\d+)\\.$","Anti-sandwich: +$1 damage."],["^Пьяная траектория: смертельный урон отменён\\.$","Drunk trajectory: lethal damage cancelled."],["^Бонусное действие скана можно потратить только на направленное действие по отсканированной цели\\.$","The scan bonus action can only be spent on a directed action against the scanned target."],["^Хмельный барьер срабатывает\\.$","Drunken Barrier triggers."],["^(.+) забирает (\\d+) здоровья у (.+)\\.$","$1 drains $2 health from $3."],["^(.+) восстанавливает (\\d+) здоровья\\.$","$1 restores $2 health."],["^(.+): анти-бутерброд — на следующем ходу можно выбрать бафф\\.$","$1: anti-sandwich — a buff can be chosen on their next turn."],["^(.+) выбирает анти-бутерброд: \\+2 к урону на этот ход\\.$","$1 chooses anti-sandwich: +2 damage this turn."],["^(.+) выбирает анти-бутерброд: получаемый урон меньше на 2 до следующего хода\\.$","$1 chooses anti-sandwich: incoming damage reduced by 2 until their next turn."],["^(.+) выбирает анти-бутерброд: возьмёт 2 артефакта, артефакты дешевле на 2 менталки на этот ход\\.$","$1 chooses anti-sandwich: takes 2 artifacts, artifacts cost 2 mental less this turn."],["^(.+) не сможет обычной атакой бить (.+) до конца своего следующего хода\\.$","$1 cannot attack $2 with a normal attack until the end of its next turn."],["^(.+) не сможет применять способности против (.+) до конца своего следующего хода\\.$","$1 cannot use abilities against $2 until the end of its next turn."],["^Подкуп: нельзя применять способности против (.+) до конца хода\\.$","Bribe: cannot use abilities against $1 until the end of the turn."],["^Нельзя атаковать (.+) до конца хода\\.$","You cannot attack $1 until the end of the turn."],["^(.+) восстанавливает (\\d+) щита и возвращает карту щита\\.$","$1 restores $2 shield and returns the shield card."],["^(.+) восстанавливает (\\d+) щита\\.$","$1 restores $2 shield."],["^(.+): аналитический скан \\(наложил (.+)\\)\\.$","$1: analytical scan (applied by $2)."],["^Аналитический скан: (.+) получает дополнительное действие по цели (.+)\\.$","Analytical scan: $1 gets an extra action against $2."],["^Бонусное действие можно потратить только на отсканированную цель\\.$","The bonus action can only be spent on the scanned target."],["^Сначала выберите, кому направить урон\\.$","First choose who receives the damage."],["^Эту цель выбрать нельзя\\.$","You cannot choose this target."],["^Этот игрок не наносил вам урона или уже выбыл\\.$","This player has not damaged you or has already been eliminated."],["^Парирование: урон (\\d+) возвращается (.+)\\.$","Parry: $1 damage returns to $2."],["^Бить некого: срабатывает вариант с уроном и кражей\\.$","No one to hit: the damage-and-theft variant triggers."],["^(.+): в новом сбросе собраны все (\\d+) способностей — они перешли в старый сброс\\.$","$1: all $2 abilities are in the new discard — they moved to the old discard."],["^(.+) забирает (\\d+) энергии у (.+)\\.$","$1 steals $2 energy from $3."],["^Нельзя применить: это убьёт вас\\.$","You cannot use this: it would kill you."],["^(.+) применяет «(.+)» на (.+) — (.+)\\.$","$1 uses \"$2\" on $3 — $4."],["^(.+) применяет «(.+)» на (.+)\\.$","$1 uses \"$2\" on $3."],["^(.+) применяет (.+) на (.+)\\.$","$1 uses $2 on $3."],["^(.+) обязан атаковать ([^,.]+)\\.$","$1 must attack $2."],["^Щит (.+) срезан на (\\d+)\\.$","Shield of $1 is cut by $2."],["^(.+) обязан ударить (.+) обычной атакой: урон снижен на 1 до конца хода, а во время удара он получит (\\d+) урона\\.$","$1 must strike $2 with a basic attack: damage is reduced by 1 until the end of the turn, and during the strike they will take $3 damage."],["^Гравитационная ловушка ослабла: (.+) снова может наносить урон\\.$","Gravitational trap weakens: $1 can deal damage again."],["^Все платят больше и бьют слабее\\.$","Everyone pays more and hits weaker."],["^Мутация: (.+) наносит и получает на 2 меньше до конца круга\\.$","Mutation: $1 deals and takes 2 less until the end of the round."],["^Мутация: (.+) бьёт на 2 слабее\\.$","Mutation: $1 deals 2 less damage."],["^Мутация: (.+) получает на 2 меньше\\.$","Mutation: $1 takes 2 less damage."],["^Мутация спадает с (.+)\\.$","Mutation wears off $1."],["^(.+) атакует (.+) и крадёт артефакт\\.$","$1 attacks $2 and steals an artifact."],["^(.+) крадёт (.+)\\.$","$1 steals $2."],["^Дымовая шашка: (.+) нельзя ударить обычной атакой и способностями до его следующего хода\\.$","Smoke bomb: $1 cannot be hit by basic attacks or abilities until their next turn."],["^Дымовая шашка: удар не достигает (.+)\\.$","Smoke bomb: the hit does not reach $1."],["^(.+) отменяет полученный урон\\.$","$1 cancels the incoming damage."],["^Нельзя направить удар в того, кто нанёс последний урон\\.$","You cannot direct the hit at whoever dealt the last damage."],["^У Бори пока нет последнего полученного урона\\.$","Borya has not taken any damage yet."],["^(.+) выбрал (.+) для сброса\\.$","$1 marked $2 for discard."],["^(.+) возвращает (\\d+) здоровья за последний урон\\.$","$1 recovers $2 health for the last damage."],["^Пьяная траектория: урон (\\d+) направлен в (.+)\\.$","Drunk trajectory: $1 damage is redirected at $2."],["^(.+) сбрасывает все дебаффы\\.$","$1 clears all debuffs."],["^Нужно минимум (\\d+) артефакта в руке\\.$","You need at least $1 artifacts in hand."],["^(.+) ещё не получал урон\\.$","$1 has not taken damage yet."],["^Хайп: Люся берёт артефакт\\.$","Hype: Lyusya takes an artifact."],["^Хайп: рука артефактов полна\\.$","Hype: artifact hand is full."],["^Фотонный барьер: весь следующий получаемый урон будет заблокирован до вашего следующего хода\\.$","Photon barrier: all of the next incoming damage will be blocked until your next turn."],["^Фотонный барьер поглотил весь удар: (\\d+)\\.$","Photon barrier absorbed the whole hit: $1."],["^(.+) без менталки и энергии сбрасывает артефакты: (.+)\\.$","$1 with no mental and no energy discards artifacts: $2."],["^Пропуск хода уже наложен в этом ходу\\.$","A turn skip has already been placed this turn."],["^(.+) уже наложил пропуск хода в этом ходу\\.$","$1 already placed a turn skip this turn."],["^Рука заполнена: способности сверх лимита не возвращаются\\.$","Hand is full: abilities beyond the limit are not returned."],["^Рука заполнена: способности не берутся\\.$","Hand is full: no abilities are taken."],["^Аудит: (.+) получает от (.+) на (\\d+) больше урона\\.$","Audit: $1 takes $3 more damage from $2."],["^Аудит: урон по (.+) увеличен на (\\d+)\\.$","Audit: damage to $1 is increased by $2."],["^(.+) забирает (\\d+) менталки у (.+)\\.$","$1 steals $2 mental from $3."],["^Метка контракта на (.+): урон по ней лечит на (\\d+)\\.$","Contract mark on $1: damage to them heals for $2."],["^(.+) смотрит, какие способности можно взять\\.$","$1 looks through the abilities available to take."],["^(.+) берёт «(.+)» из пула\\.$","$1 takes \"$2\" from the pool."],["^(.+) берёт «(.+)» из доступного сброса\\.$","$1 takes \"$2\" from the available discard."],["^(.+) берёт «(.+)» из недоступного сброса\\.$","$1 takes \"$2\" from the locked discard."],["^(.+) не может отдать ресурсы: только шесть урона\\.$","$1 cannot give resources: six damage only."],["^Этот вариант недоступен: у цели нет нужных ресурсов\\.$","That option is unavailable: the target lacks the required resources."],["^(.+): выбирать не из чего\\.$","$1: nothing to choose from."],["^Щит (.+): (\\d+) из (\\d+)\\.$","Shield of $1: $2 of $3."],["^Рёв снят: обидчика защищает ловушка\\.$","Roar lifted: the bully is protected by the trap."],["^Рёв снят: (.+) под защитой ловушки\\.$","Roar lifted: $1 is protected by the trap."],["^Ваш ход, круг (\\d+)\\.$","Your turn, round $1."],["^Вы (.+)\\.$","You are $1."],["^Здоровье (\\d+) из (\\d+)\\.$","Health $1 of $2."],["^Менталка (\\d+) из (\\d+)\\.$","Mental $1 of $2."],["^Энергия (\\d+) из (\\d+)\\.$","Energy $1 of $2."],["^Остальные участники\\.$","Other players."],["^(.+): (\\d+) из (\\d+)\\.$","$1: $2 of $3."],["^(.+): выбыл\\.$","$1: eliminated."],["^Артефактов в руке: (\\d+)\\.$","Artifacts in hand: $1."],["^Способности: (.+)\\.$","Abilities: $1."],["^Способностей в руке нет\\.$","No abilities in hand."],["^(.+) подчиняет: (.+)\\.$","$1 controls: $2."],["^Психоз: (.+) бьёт способностью «(.+)»\\.$","Psychosis: $1 strikes with the ability \"$2\"."],["^Психоз: (.+) бьёт обычной атакой на (\\d+)\\.$","Psychosis: $1 strikes with a basic attack for $2."],["^(.+) смотрит верх колоды, но брать нечего\\.$","$1 looks at the top of the deck, but there is nothing to take."],["^(.+) не может наносить урон (.+)\\.$","$1 cannot deal damage to $2."],["^Гравитационная ловушка: наносить урон (.+) нельзя\\.$","Gravity trap: you cannot deal damage to $1."],["^Гравитационная ловушка: это заденет (.+), а наносить ему урон нельзя\\.$","Gravity trap: that would hit $1, and dealing damage to them is banned."],["^Гравитационная ловушка: бить некого, других соседей нет\\.$","Gravity trap: no one left to hit, no other neighbors."],["^Под рёвом можно только ударить (.+)\\.$","Under the roar you can only strike $1."],["^Рёв снят: дотянуться до обидчика нельзя\\.$","Roar lifted: the bully is out of reach."],["^(.+) обязан ударить (.+) и получит (\\d+) урона во время удара\\.$","$1 must strike $2 and will take $3 damage during the strike."],["^Рёв: (.+) получает (\\d+) урона за удар\\.$","Roar: $1 takes $2 damage for the strike."],["^Снижение урона от щита закончилось\\.$","Shield damage reduction has ended."],["^(.+) тратит действие на пропуск и восстанавливает менталку: (\\d+) стало (\\d+) из (\\d+); осталось дополнительных действий: (\\d+)\\.$","$1 spends an action on the pass and recovers mental: $2 to $3 of $4. Extra actions left: $5."],["^Запрет брать артефакты из колоды\\.$","Taking artifacts from the deck is banned."],["^Запрет: способности от (\\d+), артефакты от (\\d+)\\.$","Ban: abilities from $1, artifacts from $2."],["^(.+): сбрасывать нечего\\.$","$1: nothing to discard."],["^(.+) возвращает способность «(.+)» в руку\\.$","$1 returns the ability \"$2\" to hand."],["^(.+) на своём ходу обязан атаковать соседа, но не (.+)\\.$","$1 must attack a neighbour on their turn, but not $2."],["^(.+) обязан атаковать соседа, но не (.+)\\.$","$1 must attack a neighbour, but not $2."],["^(.+) обязан атаковать соседа\\.$","$1 must attack a neighbour."],["^Цель бьёт слабее на (\\d+)\\.$","The target hits $1 weaker."],["^(.+) бьёт слабее на (\\d+)\\.$","$1 hits $2 weaker."],["^(.+) усиливает свой урон на (\\d+) на (\\d+) хода\\.$","$1 boosts its damage by $2 for $3 turn."],["^Партия окончена, все выбыли\\.$","The game is over: everyone was eliminated."],["^(.+) меняется: отдаёт (.+) и берёт (.+)\\.$","$1 swaps: gives away $2 and takes $3."],["^(.+) сбрасывает контроль и запреты\\.$","$1 clears control effects and bans."],["^(.+) восстанавливает (\\d+) способности без действия\\.$","$1 recovers $2 abilities without spending an action."],["^Партия окончена, победил (.+)\\.$","$1 wins the game."],["^Партия окончена, ничья\\.$","The game is over: a draw."],["^Ничья\\.$","A draw."],["^(.+) наносит (.+) урона (.+)\\.$","$1 deals $2 damage to $3."],["^Метка контракта на (.+)\\.$","Contract mark on $1."],["^Психоз: (.+) бьёт способностью «(.+)\"\\.$","Psychosis: $1 hits with the ability \"$2\"."],["^Психоз: (.+) бьёт способностью «(.+)\"\\u00bb\\.$","Psychosis: $1 hits with the ability \"$2\"."],["^Психоз: (.+) применяет (.+)\\.$","Psychosis: $1 uses $2."],["^Психоз: (.+)\\.$","Psychosis: $1."],["^(.+) получает (\\d+)\\.$","$1 takes $2 damage."],["^Осталось (\\d+) из (\\d+)\\.$","$1 of $2 health left."],["^(.+) восстанавливает (\\d+) за задетую цель\\.$","$1 restores $2 per target hit."],["^(.+) восстанавливает (\\d+), теперь (\\d+)\\.$","$1 restores $2, now at $3."],["^(.+) выбывает\\.$","$1 is eliminated."],["^Его артефакты уходят в сброс: (\\d+)\\.$","Their artifacts go to the discard pile: $1."],["^(.+) бьёт (.+)\\.$","$1 hits $2."],["^(.+) атакует (.+)\\.$","$1 attacks $2."],["^(.+) применяет «(.+)» — (.+)\\.$","$1 uses \"$2\" — $3."],["^(.+) применяет «(.+)»\\.$","$1 uses \"$2\"."],["^(.+) применяет (.+)\\.$","$1 uses $2."],["^(.+) берёт «(.+)» из колоды\\.$","$1 takes \"$2\" from the deck."],["^(.+) берёт из колоды: (.+)\\.$","$1 draws from the deck: $2."],["^(.+) берёт артефактов: (\\d+) и может ещё действовать\\.$","$1 takes an artifact ($2) and may still act."],["^(.+): артефактов (\\d+), урон (\\d+)\\.$","$1: $2 artifacts, damage $3."],["^(.+): артефактов (\\d+) из нужных (\\d+), урона нет\\.$","$1: has $2 of the $3 artifacts required, no damage."],["^(.+) берёт артефактов: (\\d+)\\.$","$1 draws artifacts: $2."],["^(.+) забирает способность «(.+)» сверх лимита руки\\.$","$1 takes the ability \"$2\" beyond the hand limit."],["^(.+) забирает способность «(.+)»\\.$","$1 takes the ability \"$2\"."],["^(.+) теряет способность «(.+)»\\.$","$1 loses the ability \"$2\"."],["^(.+) забирает (.+)\\.$","$1 takes $2."],["^(.+) отдаёт (.+)\\.$","$1 gives away $2."],["^(.+) возвращает «(.+)»\\.$","$1 returns \"$2\"."],["^(.+) сбрасывает (\\d+) артефактов\\.$","$1 discards $2 artifacts."],["^(.+) сбрасывает (.+)\\.$","$1 discards $2."],["^(.+) меняется: отдаёт (.+) и берёт (.+)\\.$","$1 swaps: gives away $2 and takes $3."],["^(.+) крадёт (.+) вместо удара\\.$","$1 steals $2 instead of attacking."],["^(.+) обменивает (.+) и берёт «(.+)» из свежего пула\\.$","$1 trades $2 and takes \"$3\" from the fresh pool."],["^(.+) обменивает (.+) и берёт «(.+)» сверху старого сброса\\.$","$1 trades $2 and takes \"$3\" from the top of the old discard pile."],["^(.+) обменивает (.+) и получает «(.+)» из свежего пула по выбору, а также (\\d+) энергии\\.$","$1 trades $2 and takes \"$3\" from the fresh pool by choice, plus $4 energy."],["^(.+) обменивает (.+) на (\\d+) энергии\\.$","$1 trades $2 for $3 energy."],["^(.+) меняет (.+) на (\\d+) энергии и берёт способность «(.+)» из свежего пула\\.$","$1 trades $2 for $3 energy and takes the ability \"$4\" from the fresh pool."],["^(.+) меняет (.+) на (\\d+) энергии и берёт способность «(.+)» сверху старого сброса\\.$","$1 trades $2 for $3 energy and takes the ability \"$4\" from the top of the old discard pile."],["^(.+) меняет (.+) на (\\d+) энергии\\.$","$1 trades $2 for $3 energy."],["^Цель hits слабее на (\\d+)\\.$","The target hits $1 weaker."],["^(.+) hits слабее на (\\d+)\\.$","$1 hits $2 weaker."],["^(.+) обменивает (.+) на энергию\\.$","$1 trades $2 for energy."],["^Щит (.+): (\\d+) из (\\d+)\\.$","$1's shield: $2 of $3."],["^(.+): щит поглотил (\\d+), осталось (\\d+)\\.$","$1: shield absorbed $2, $3 left."],["^(.+): щит поглотил (\\d+), щит разрушен\\.$","$1: shield absorbed $2 and broke."],["^Щит (.+) разрушен, карта уходит в сброс\\.$","$1's shield is broken, the card goes to the discard pile."],["^Щит (.+) уменьшен до (\\d+)\\.$","$1's shield reduced to $2."],["^Защита (.+) гасит (\\d+)\\.$","$1's defence absorbs $2."],["^Следующий удар будет заблокирован\\.$","The next hit will be blocked."],["^(.+): энергия (\\d+)\\.$","$1: energy $2."],["^(.+): менталка (\\d+)\\.$","$1: mental $2."],["^(.+): артефактов нет\\.$","$1: no artifacts."],["^Пропуск хода\\.$","Turn skipped."],["^(.+) пропускает ход и восстанавливает менталку: (\\d+) стало (\\d+) из (\\d+)\\.$","$1 skips the turn and recovers mental: $2 to $3 of $4."],["^Щит разрушен: все теряют по (\\d+) энергии\\.$","Shield broken: everyone loses $1 energy."],["^Щит разрушен: (.+) теряет (\\d+) энергии\\.$","Shield broken: $1 loses $2 energy."],["^Пропуск хода: (.+) пропустит следующий ход\\.$","Skip: $1 will miss the next turn."],["^Пропуск хода: цели нет\\.$","Skip: no target."],["^(.+) пропускает ход\\.$","$1 skips a turn."],["^(.+) получает дополнительное действие\\.$","$1 gains an extra action."],["^(.+) сбрасывает контроль и запреты\\.$","$1 clears control effects and bans."],["^(.+) на следующем ходу не сможет бить (.+)\\.$","$1 will not be able to hit $2 next turn."],["^(.+) полностью игнорирует урон, теряя две менталки\\.$","$1 ignores the damage entirely, losing two mental."],["^Запрет обычной атаки\\.$","Basic attacks banned."],["^Запрет артефактов\\.$","Artifacts banned."],["^Запрет способностей\\.$","Abilities banned."],["^Запрет: способности от (\\d+), артефакты от (\\d+)\\.$","Ban: abilities from $1, artifacts from $2."],["^Дебаф: (\\d+) урона в конце хода цели, если не вылечится\\.$","Debuff: $1 damage at the end of the target's turn unless healed."],["^Отложенный урон по (.+) срабатывает\\.$","Delayed damage on $1 triggers."],["^Отложенный урон снят лечением\\.$","Delayed damage removed by healing."],["^Получаемый урон снижен на (\\d+) на (\\d+) хода\\.$","Incoming damage reduced by $1 for $2 turn."],["^Урон следующей атаки увеличен на (\\d+)\\.$","Next attack damage increased by $1."],["^Прибавка к урону: \\+(\\d+)\\.$","Damage bonus: +$1."],["^(.+) смотрит карты (.+)\\.$","$1 looks at $2's cards."],["^(.+) смотрит верх колоды и берёт (.+), остальные возвращаются в колоду\\.$","$1 looks at the top of the deck, takes $2, and puts the rest back."],["^(.+) берёт (.+), остальные карты возвращаются в колоду\\.$","$1 takes $2, and the rest go back into the deck."],["^(.+) смотрит верх колоды: колода пуста\\.$","$1 looks at the top of the deck: the deck is empty."],["^(.+) смотрит верх колоды: (.+)\\.$","$1 looks at the top of the deck: $2."],["^Артефакты: нет\\.$","Artifacts: none."],["^Артефактов нет\\.$","No artifacts."],["^Артефакты: (.+)\\.$","Artifacts: $1."],["^Способности: нет\\.$","Abilities: none."],["^Способности: (.+)\\.$","Abilities: $1."],["^(.+) играет (.+) и не пропускает ход\\.$","$1 plays $2 and does not skip the turn."],["^(.+): ход под пропуском, есть карта против пропуска\\.$","$1: turn under a skip, and there is a card against it."],["^(.+) выбирает: (.+)\\.$","$1 chooses: $2."],["^(.+): (.+) выбирает — (.+)\\.$","$1: $2 chooses — $3."],["^Цель решает: отдать ресурсы или получить шесть урона\\.$","The target decides: hand over resources or take six damage."],["^Сейчас нечего решать\\.$","There is nothing to decide right now."],["^Сначала цель выбирает, отдать ресурсы или получить урон\\.$","The target must first choose: hand over resources or take damage."],["^Нет такого варианта\\.$","No such option."],["^(.+) играет реакцию «(.+)»\\.$","$1 plays the reaction \"$2\"."],["^(.+) играет реакцию «(.+)».?$","$1 plays the reaction \"$2\"."],["^Парирование: весь удар возвращается нападающему\\.$","Parry: the whole hit returns to the attacker."],["^Пьяная траектория: урон уходит в соседа атакующего\\.$","Drunk trajectory: the damage goes to the attacker's neighbour."],["^Урон отменён, (.+) восстанавливает (\\d+) и получает щит\\.$","Damage cancelled, $1 restores $2 and gains a shield."],["^Контракт: (.+) восстанавливает (\\d+)\\.$","Contract: $1 restores $2."],["^Психоз: (.+) бьёт способностью «(.+)»\\.$","Psychosis: $1 hits with the ability \"$2\"."],["^(.+) обязана ударить (.+)\\.$","$1 must hit $2."],["^Цель обязана ударить соседа\\.$","The target must hit a neighbour."],["^Старый сброс артефактов перемешан в колоду\\.$","The old artifact discard pile is shuffled into the deck."],["^Новый сброс артефактов перемешан в колоду\\.$","The new artifact discard pile is shuffled into the deck."],["^(.+) берёт в руку «(.+)»\\.$","$1 takes \"$2\" into their hand."],["^Партия окончена\\.$","The game is over."],["^Сейчас не ваш ход\\.$","It is not your turn."],["^Нечего обменивать\\.$","Nothing to trade."],["^Нет такого артефакта\\.$","No such artifact."],["^Рука заполнена\\.$","Your hand is full."],["^Рука заполнена: сначала сыграйте способность, потом возвращайте\\.$","Your hand is full: play an ability before returning one."],["^Брать нечего: пул и старый сброс пусты\\.$","Nothing to take: the pool and the old discard pile are empty."],["^Возвращать нечего: свежий пул и старый сброс пусты\\. Из нового сброса брать нельзя, пока не закончится старый\\.$","Nothing to return: the fresh pool and the old discard pile are empty."],["^Выбор уже закончен\\.$","The pick is already over."],["^Некому выбирать\\.$","Nobody to pick."],["^Такой способности нет в вашем пуле\\.$","That ability is not in your pool."],["^Неизвестное действие\\.$","Unknown action."],["^Нужна цель\\.$","A target is required."],["^Бить можно только соседа\\.$","You can only hit a neighbour."],["^Обычная атака запрещена\\.$","Basic attacks are banned."],["^Способности запрещены\\.$","Abilities are banned."],["^Артефакты запрещены\\.$","Artifacts are banned."],["^У цели нет артефактов\\.$","The target has no artifacts."],["^Цель потеряла артефакт\\.$","The target lost an artifact."],["^Сейчас не ваш ход\\.$","It is not your turn."]];
  var EN_PHRASES = {};

  function translateSentence(sentence) {
    for (var i = 0; i < EN_RULES.length; i++) {
      var re = new RegExp(EN_RULES[i][0]);
      if (re.test(sentence)) return sentence.replace(re, EN_RULES[i][1]);
    }
    return sentence;
  }

  function translateOne(text) {
    if (!text) return text;
    if (EN_PHRASES[text]) return EN_PHRASES[text];
    var parts = String(text).split(/(?<=\.)\s+/);
    for (var i = 0; i < parts.length; i++) parts[i] = translateSentence(parts[i]);
    return parts.join(" ");
  }

  window.translateEn = translateOne;

  function deep(value) {
    if (typeof value === "string") return translateOne(value);
    if (!value || typeof value !== "object") return value;
    if (Array.isArray(value)) { for (var i = 0; i < value.length; i++) value[i] = deep(value[i]); return value; }
    if (value.text) value.text = translateOne(value.text);
    if (value.question) value.question = translateOne(value.question);
    if (value.label) value.label = translateOne(value.label);
    if (value.options) value.options = deep(value.options);
    return value;
  }

  ["apply", "pickAbility", "nextStep", "statusText", "playerTargets", "abilityOptions", "artifactOptions", "pickOptions"].forEach(function (name) {
    var original = window.Engine[name];
    if (typeof original !== "function") return;
    window.Engine[name] = function () {
      var result = original.apply(null, arguments);
      if (typeof result === "string") return translateOne(result);
      return deep(result);
    };
  });
})();