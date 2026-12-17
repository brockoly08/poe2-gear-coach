// PoE 2 1.0 Gear Upgrade Coach — 12 Curated Archetypes + Custom Profile Template + Sample Character

window.POE2_GEAR_PROFILES = {
  archetypes: [
    {
      id: 'amazon_riptide_cold',
      name: 'Amazon — Accuracy-Crit Cold Spear (Riptide)',
      className: 'Huntress',
      classLabel: 'Huntress • Amazon',
      ascendancyId: 'Huntress1',
      defenseType: 'evasion', // evasion | armour | es | ar_ev | ev_es | ar_es | any
      weaponCategory: 'weapon.spear',
      offhandCategory: 'armour.shield',
      damageStyle: 'cold_attack',
      weaponSort: 'dps',
      targetSpirit: 90,
      flags: { lycosidae: true, beastialSkin: true, ci: false },
      description: 'Doubles Flat Accuracy via Lycosidae for Amazon Critical Strike, scales Cold/Phys Spear attacks + High Evasion & Deflection.',
      weights: {
        life: 1.4, fireRes: 2.2, coldRes: 2.0, lightRes: 2.2, allEleRes: 6.0, chaosRes: 2.2,
        moveSpeed: 3.0, spirit: 3.0, accuracy: 0.38, flatCold: 4.5, flatPhys: 3.8,
        attackSpeed: 5.0, critMulti: 2.2, meleeSkills: 40, dex: 1.0, str: 0.8, coldDmg: 1.5
      }
    },
    {
      id: 'pathfinder_poison_bow',
      name: 'Pathfinder — Poison Bow & Acidic Concoction',
      className: 'Ranger',
      classLabel: 'Ranger • Pathfinder',
      ascendancyId: 'Ranger3',
      defenseType: 'evasion',
      weaponCategory: 'weapon.bow',
      offhandCategory: 'armour.quiver',
      damageStyle: 'chaos_poison',
      weaponSort: 'pdps',
      targetSpirit: 90,
      flags: { lycosidae: false, beastialSkin: true, ci: false },
      description: 'Scales Physical Bow DPS, Flat Phys on Quiver/Gloves/Rings, Attack Speed, Chaos/Poison damage, and High Evasion.',
      weights: {
        life: 1.4, fireRes: 2.2, coldRes: 2.2, lightRes: 2.2, allEleRes: 6.0, chaosRes: 2.4,
        moveSpeed: 3.0, spirit: 2.8, flatPhys: 5.0, attackSpeed: 5.0, chaosDmg: 2.4,
        dex: 1.2, accuracy: 0.18, manaRegen: 0.6
      }
    },
    {
      id: 'deadeye_lightning_bow',
      name: 'Deadeye — Lightning Arrow / Crit Bow',
      className: 'Ranger',
      classLabel: 'Ranger • Deadeye',
      ascendancyId: 'Ranger1',
      defenseType: 'evasion',
      weaponCategory: 'weapon.bow',
      offhandCategory: 'armour.quiver',
      damageStyle: 'light_attack',
      weaponSort: 'dps',
      targetSpirit: 90,
      flags: { lycosidae: false, beastialSkin: true, ci: false },
      description: 'High Elemental/Phys Bow DPS, Flat Lightning/Cold on Rings/Gloves/Quiver, Attack Speed, Crit Multi, and Evasion.',
      weights: {
        life: 1.3, fireRes: 2.2, coldRes: 2.2, lightRes: 2.2, allEleRes: 6.0, chaosRes: 2.2,
        moveSpeed: 3.2, spirit: 2.5, flatLight: 4.5, flatCold: 3.8, flatPhys: 3.8,
        attackSpeed: 5.2, critChance: 2.0, critMulti: 2.4, lightDmg: 1.8, dex: 1.1
      }
    },
    {
      id: 'lich_ed_contagion',
      name: 'Lich — Essence Drain / Contagion Chaos DoT',
      className: 'Witch',
      classLabel: 'Witch • Lich',
      ascendancyId: 'Witch3',
      defenseType: 'es',
      weaponCategory: 'weapon.wand',
      offhandCategory: 'armour.focus',
      damageStyle: 'chaos_spell',
      weaponSort: 'weighted',
      targetSpirit: 90,
      flags: { lycosidae: false, beastialSkin: false, ci: false },
      description: 'Scales Spell Damage, Chaos Damage, Cast Speed, Maximum Energy Shield, Life, and Mana Regeneration.',
      weights: {
        esLocal: 1.8, esGlobal: 2.0, life: 1.1, fireRes: 2.2, coldRes: 2.2, lightRes: 2.2,
        allEleRes: 6.0, chaosRes: 2.6, moveSpeed: 3.0, spirit: 2.8, spellDmg: 2.4,
        chaosDmg: 2.8, castSpeed: 5.0, int: 1.3, mana: 0.6, manaRegen: 1.2
      }
    },
    {
      id: 'stormweaver_es_caster',
      name: 'Stormweaver / Sorceress — Pure ES Elemental Caster',
      className: 'Sorceress',
      classLabel: 'Sorceress • Stormweaver',
      ascendancyId: 'Sorceress1',
      defenseType: 'es',
      weaponCategory: 'weapon.wand',
      offhandCategory: 'armour.focus',
      damageStyle: 'ele_spell',
      weaponSort: 'weighted',
      targetSpirit: 90,
      flags: { lycosidae: false, beastialSkin: false, ci: true },
      description: 'Massive Energy Shield & Mana scaling with Spell Damage, Cast Speed, Crit Chance/Multi, and Intelligence.',
      weights: {
        esLocal: 2.2, esGlobal: 2.4, life: 0.2, fireRes: 2.2, coldRes: 2.2, lightRes: 2.2,
        allEleRes: 6.0, chaosRes: 0.5, moveSpeed: 3.0, spirit: 2.8, spellDmg: 2.2,
        lightDmg: 2.0, coldDmg: 1.8, castSpeed: 5.2, critChance: 1.8, critMulti: 2.2,
        int: 1.5, mana: 1.0, manaRegen: 1.4
      }
    },
    {
      id: 'bloodmage_crit_spell',
      name: 'Blood Mage — Life-Stacking Crit Caster',
      className: 'Witch',
      classLabel: 'Witch • Blood Mage',
      ascendancyId: 'Witch2',
      defenseType: 'any',
      weaponCategory: 'weapon.wand',
      offhandCategory: 'armour.focus',
      damageStyle: 'ele_spell',
      weaponSort: 'weighted',
      targetSpirit: 90,
      flags: { lycosidae: false, beastialSkin: false, ci: false },
      description: 'Heavy Maximum Life & Life Regen stacking paired with Spell Crit Multi, Spell Damage, and Cast Speed.',
      weights: {
        life: 2.2, lifeRegen: 3.2, esLocal: 1.0, fireRes: 2.2, coldRes: 2.2, lightRes: 2.2,
        allEleRes: 6.0, chaosRes: 2.6, moveSpeed: 3.0, spirit: 2.6, spellDmg: 2.2,
        castSpeed: 4.8, critChance: 1.8, critMulti: 2.8, int: 1.0, str: 1.0
      }
    },
    {
      id: 'infernalist_minion',
      name: 'Infernalist — Minion & Spirit Stacker',
      className: 'Witch',
      classLabel: 'Witch • Infernalist',
      ascendancyId: 'Witch1',
      defenseType: 'es',
      weaponCategory: 'weapon.sceptre',
      offhandCategory: 'armour.shield',
      damageStyle: 'minion_spirit',
      weaponSort: 'weighted',
      targetSpirit: 160,
      flags: { lycosidae: false, beastialSkin: false, ci: false },
      description: 'Prioritizes Maximum Spirit on Sceptre/Chest/Amulet alongside Energy Shield, Life, and Resistances.',
      weights: {
        spirit: 5.5, esLocal: 1.8, esGlobal: 1.8, life: 1.3, fireRes: 2.4, coldRes: 2.2,
        lightRes: 2.2, allEleRes: 6.0, chaosRes: 2.5, moveSpeed: 3.0, int: 1.2, str: 0.8
      }
    },
    {
      id: 'invoker_ev_es_monk',
      name: 'Invoker — Evasion / ES Quarterstaff Crit',
      className: 'Monk',
      classLabel: 'Monk • Invoker',
      ascendancyId: 'Monk2',
      defenseType: 'ev_es',
      weaponCategory: 'weapon.warstaff',
      offhandCategory: 'none',
      damageStyle: 'cold_attack',
      weaponSort: 'dps',
      targetSpirit: 120,
      flags: { lycosidae: false, beastialSkin: false, ci: false },
      description: 'High Quarterstaff DPS with Evasion/ES hybrid armor, Flat Cold/Lightning, Attack Speed, Crit Multi, and +Melee Skills.',
      weights: {
        life: 1.2, esLocal: 1.6, esGlobal: 1.5, fireRes: 2.2, coldRes: 2.2, lightRes: 2.2,
        allEleRes: 6.0, chaosRes: 2.4, moveSpeed: 3.0, spirit: 2.5, flatCold: 4.0,
        flatLight: 4.0, flatPhys: 3.8, attackSpeed: 5.0, critChance: 2.0, critMulti: 2.4,
        meleeSkills: 40, dex: 1.0, int: 1.0
      }
    },
    {
      id: 'titan_armour_slam',
      name: 'Titan / Warbringer — Armour & Life Melee Slam',
      className: 'Warrior',
      classLabel: 'Warrior • Titan / Warbringer',
      ascendancyId: 'Warrior1',
      defenseType: 'armour',
      weaponCategory: 'weapon.twomace',
      offhandCategory: 'armour.shield',
      damageStyle: 'phys_attack',
      weaponSort: 'pdps',
      targetSpirit: 60,
      flags: { lycosidae: false, beastialSkin: false, ci: false },
      description: 'Maxes Two-Hand Physical DPS, High Armour, Maximum Life, Strength, Flat Phys, and +Melee Skills.',
      weights: {
        life: 1.8, lifeRegen: 2.5, fireRes: 2.2, coldRes: 2.2, lightRes: 2.2, allEleRes: 6.0,
        chaosRes: 2.4, moveSpeed: 3.0, spirit: 2.0, flatPhys: 5.0, meleeSkills: 42,
        attackSpeed: 4.0, str: 1.4, accuracy: 0.25
      }
    },
    {
      id: 'smith_fire_ignite',
      name: 'Smith of Kitava — Fire / Ignite Tank',
      className: 'Warrior',
      classLabel: 'Warrior • Smith of Kitava',
      ascendancyId: 'Warrior3',
      defenseType: 'armour',
      weaponCategory: 'weapon.onemace',
      offhandCategory: 'armour.shield',
      damageStyle: 'fire_attack',
      weaponSort: 'dps',
      targetSpirit: 90,
      flags: { lycosidae: false, beastialSkin: false, ci: false },
      description: 'Stacks Fire Resistance (scales All Res!), Life, Armour, Flat Fire/Phys, and % Fire Damage.',
      weights: {
        life: 1.8, lifeRegen: 2.8, fireRes: 4.0, coldRes: 1.2, lightRes: 1.2, allEleRes: 5.0,
        chaosRes: 2.6, moveSpeed: 3.0, spirit: 2.5, flatFire: 4.5, fireDmg: 2.4,
        str: 1.3, meleeSkills: 35
      }
    },
    {
      id: 'mercenary_crossbow',
      name: 'Witchhunter / Tactician — Crossbow Elemental',
      className: 'Mercenary',
      classLabel: 'Mercenary • Witchhunter / Tactician',
      ascendancyId: 'Mercenary1',
      defenseType: 'ar_ev',
      weaponCategory: 'weapon.crossbow',
      offhandCategory: 'none',
      damageStyle: 'light_attack',
      weaponSort: 'dps',
      targetSpirit: 90,
      flags: { lycosidae: false, beastialSkin: false, ci: false },
      description: 'High Crossbow Total DPS, Flat Elemental/Phys on Rings & Gloves, Attack Speed, Life, and Resistances.',
      weights: {
        life: 1.5, fireRes: 2.2, coldRes: 2.2, lightRes: 2.2, allEleRes: 6.0, chaosRes: 2.2,
        moveSpeed: 3.0, spirit: 2.5, flatLight: 4.2, flatFire: 4.2, flatPhys: 4.2,
        attackSpeed: 4.8, str: 0.9, dex: 1.0, accuracy: 0.22
      }
    },
    {
      id: 'duelist_knight_sword',
      name: 'Knight / Master at Arms — Sword & Shield Duelist',
      className: 'Duelist',
      classLabel: 'Duelist • Knight',
      ascendancyId: 'Duelist2',
      defenseType: 'ar_ev',
      weaponCategory: 'weapon.onesword',
      offhandCategory: 'armour.shield',
      damageStyle: 'phys_attack',
      weaponSort: 'pdps',
      targetSpirit: 90,
      flags: { lycosidae: false, beastialSkin: false, ci: false },
      description: 'Physical/Crit Sword & Shield (or 2H Sword) Duelist scaling Armour + Evasion, Life, Flat Phys, Attack Speed & +Melee Skills.',
      weights: {
        life: 1.6, fireRes: 2.2, coldRes: 2.2, lightRes: 2.2, allEleRes: 6.0, chaosRes: 2.4,
        moveSpeed: 3.0, spirit: 2.5, flatPhys: 4.8, attackSpeed: 4.8, meleeSkills: 40,
        critChance: 1.6, critMulti: 2.0, accuracy: 0.25, str: 1.1, dex: 1.0
      }
    },
    {
      id: 'shadow_assassin_dagger',
      name: 'Assassin / Infiltrator — Crit Dagger / Trap Shadow',
      className: 'Shadow',
      classLabel: 'Shadow • Assassin',
      ascendancyId: 'Shadow1',
      defenseType: 'ev_es',
      weaponCategory: 'weapon.dagger',
      offhandCategory: 'armour.buckler',
      damageStyle: 'chaos_poison',
      weaponSort: 'dps',
      targetSpirit: 90,
      flags: { lycosidae: false, beastialSkin: false, ci: false },
      description: 'Crit / Poison Dagger Shadow scaling Evasion + ES, Flat Phys/Cold, Attack Speed, Crit Multi, and Chaos Damage.',
      weights: {
        life: 1.3, esLocal: 1.5, esGlobal: 1.4, fireRes: 2.2, coldRes: 2.2, lightRes: 2.2,
        allEleRes: 6.0, chaosRes: 2.4, moveSpeed: 3.2, spirit: 2.6, flatPhys: 4.6,
        flatCold: 3.8, attackSpeed: 5.0, critChance: 2.0, critMulti: 2.6, chaosDmg: 2.0,
        accuracy: 0.25, dex: 1.1, int: 0.9
      }
    },
    {
      id: 'custom_blank',
      name: 'Custom Build — Pick Class, Weapon, Defense & Damage Below',
      className: 'Duelist',
      classLabel: 'Any Class • Custom',
      ascendancyId: 'Duelist2',
      defenseType: 'any',
      weaponCategory: 'weapon.onesword',
      offhandCategory: 'armour.shield',
      damageStyle: 'phys_attack',
      weaponSort: 'pdps',
      targetSpirit: 60,
      flags: { lycosidae: false, beastialSkin: false, ci: false },
      description: 'Pick your exact Class, Ascendancy, Weapon, Off-Hand, Defense Base, and Damage Style below to auto-build tailored searches!',
      weights: {
        life: 1.5, fireRes: 2.2, coldRes: 2.2, lightRes: 2.2, allEleRes: 6.0, chaosRes: 2.2,
        moveSpeed: 3.0, spirit: 2.2, flatPhys: 4.5, attackSpeed: 4.5, meleeSkills: 38
      }
    }
  ],

  // 1-Click Live Demo Character (Lv 42 Riptide Amazon BEFORE upgrades — lets anyone test the exact loop!)
  sampleCharacter: {
    name: 'Lv 42 Riptide Amazon (Demo)',
    profileId: 'amazon_riptide_cold',
    level: 42,
    stageId: 'act4',
    totalBudget: 15,
    currency: 'exalted',
    sheet: {
      life: 675,
      es: 66,
      spirit: 60,
      fireRes: 24,
      coldRes: 27,
      lightRes: 5,
      chaosRes: 9,
      str: 44,
      dex: 93,
      int: 59
    },
    items: {
      weapon: `Item Class: Spears
Rarity: Rare
Rapture Edge
Forked Spear
--------
Physical Damage: 29-77 (augmented)
Critical Hit Chance: 5.00%
Attacks per Second: 1.55
--------
Requires: Level 26, 17 Str, 38 Dex
--------
Sockets: S
--------
Item Level: 32
--------
{ Prefix Modifier "Burnished" (Tier: 8) — Damage, Physical, Attack }
Adds 4(4-6) to 7(7-11) Physical Damage
{ Prefix Modifier "Wicked" (Tier: 6) — Damage, Physical, Attack }
83(65-84)% increased Physical Damage
{ Prefix Modifier "Catalysing" (Tier: 6) — Damage, Elemental, Fire, Cold, Lightning }
29(19-35)% increased Elemental Damage with Attacks
{ Fractured Suffix Modifier "of Conflict" (Tier: 3) — Attack }
+2 to Level of all Melee Skills
{ Suffix Modifier "of the Locust" (Tier: 4) — Life, Physical, Attack }
Leeches 6.83(6-6.9)% of Physical Damage as Life
{ Suffix Modifier "of Rejuvenation" (Tier: 4) — Life, Attack }
Grants 2 Life per Enemy Hit`,
      offhand: `Item Class: Tower Shields
Rarity: Unique
Lycosidae
Rampart Tower Shield
--------
Block chance: 29% (augmented)
Armour: 178 (augmented)
--------
Requires: Level 28, 42 Str
--------
Sockets: S
--------
Item Level: 71
--------
{ Unique Modifier }
14(10-15)% increased Block chance
{ Unique Modifier — Armour }
85(60-100)% increased Armour
{ Unique Modifier — Attack }
Accuracy Rating is Doubled — Unscalable Value`,
      helmet: `Item Class: Helmets
Rarity: Unique
Wings of Caelyn
Rusted Greathelm
--------
Armour: 49 (augmented)
--------
Item Level: 14
--------
{ Unique Modifier — Armour }
+20 to Armour
{ Unique Modifier }
10(5-15)% increased Rarity of Items found
{ Unique Modifier — Attribute }
+23(20-30) to Dexterity
{ Unique Modifier — Attack }
Gain 1 Rage on Melee Hit`,
      chest: `Item Class: Body Armours
Rarity: Rare
Corpse Mantle
Scout's Vest
--------
Evasion Rating: 326 (augmented)
--------
Requires: Level 33, 54 Dex
--------
Item Level: 34
--------
{ Prefix Modifier "Sanguine" (Tier: 11) — Life }
+36(30-39) to maximum Life
{ Prefix Modifier "Ghost's" (Tier: 7) — Evasion }
36(27-42)% increased Evasion Rating
{ Suffix Modifier "of Iron Skin" (Tier: 7) }
+61(50-72) to Stun Threshold
{ Suffix Modifier "of the Salamander" (Tier: 7) — Elemental, Fire, Resistance }
+11(11-15)% to Fire Resistance`,
      gloves: `Item Class: Gloves
Rarity: Rare
Carrion Paw
Sectioned Bracers
--------
Evasion Rating: 80 (augmented)
--------
Requires: Level 28, 36 Dex
--------
Sockets: S
--------
Item Level: 34
--------
{ Prefix Modifier "Fawn's" (Tier: 5) — Life, Evasion }
18(14-20)% increased Evasion Rating
+11(11-19) to maximum Life
{ Prefix Modifier "Humming" (Tier: 9) — Damage, Elemental, Lightning, Attack }
Adds 1 to 6(4-6) Lightning damage to Attacks
{ Suffix Modifier "of Combat" (Tier: 2) — Attack }
+1 to Level of all Melee Skills
{ Suffix Modifier "of Infusion" (Tier: 6) — Mana }
Gain 6(6-9) Mana per enemy killed`,
      boots: `Item Class: Boots
Rarity: Unique
Luminous Pace
Straw Sandals
--------
Quality: +6% (augmented)
Energy Shield: 45 (augmented)
--------
Item Level: 8
--------
{ Unique Modifier — Speed }
10% increased Movement Speed
{ Unique Modifier — Energy Shield }
+28(20-30) to maximum Energy Shield
{ Unique Modifier — Attribute }
+7(5-10) to Intelligence`,
      amulet: `Item Class: Amulets
Rarity: Unique
Rondel of Fragility
Lunar Amulet
--------
Requires: Level 14
--------
Item Level: 66
--------
{ Implicit Modifier — Energy Shield }
+21(20-30) to maximum Energy Shield
--------
{ Unique Modifier — Speed }
10% increased Skill Speed
{ Unique Modifier — Critical }
13(12-15)% increased Critical Hit Chance
{ Unique Modifier — Elemental, Fire, Cold, Lightning, Resistance }
-10% to all Elemental Resistances
{ Unique Modifier — Damage }
25(20-30)% increased Damage`,
      ring1: `Item Class: Rings
Rarity: Unique
Polcirkeln
Sapphire Ring
--------
Requires: Level 12
--------
Item Level: 45
--------
{ Implicit Modifier — Cold, Resistance }
+25(20-30)% to Cold Resistance
--------
{ Unique Modifier }
Enemies Chilled by your Hits can be Shattered as though Frozen`,
      ring2: `Item Class: Rings
Rarity: Rare
Gale Loop
Amethyst Ring
--------
Requires: Level 26
--------
Item Level: 35
--------
{ Implicit Modifier — Chaos, Resistance }
+9(7-13)% to Chaos Resistance
--------
{ Prefix Modifier "Polished" (Tier: 7) — Damage, Physical, Attack }
Adds 3(2-4) to 8(5-8) Physical Damage to Attacks
{ Prefix Modifier "Alpine" (Tier: 4) — Damage, Elemental, Cold }
18(18-22)% increased Cold Damage
{ Suffix Modifier "of Infusion" (Tier: 4) — Mana }
Gain 7(6-9) Mana per enemy killed
{ Suffix Modifier "of the Penguin" (Tier: 7) — Elemental, Cold, Resistance }
+13(11-15)% to Cold Resistance`,
      belt: `Item Class: Belts
Rarity: Unique
Midnight Braid
Linen Belt
--------
Item Level: 67
--------
{ Implicit Modifier — Mana }
34(30-40)% increased Mana Recovery from Flasks
{ Implicit Modifier — Charm }
Has 2(1-2) Charm Slots
--------
{ Unique Modifier — Mana }
+41(30-50) to maximum Mana
{ Unique Modifier — Elemental, Fire, Cold, Lightning, Resistance }
+14(10-15)% to all Elemental Resistances
{ Unique Modifier — Life, Mana }
50% of Damage taken Recouped as Mana`
    }
  }
};
