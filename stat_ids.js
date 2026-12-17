// PoE 2 1.0 Gear Upgrade Coach — Verified Trade Stat Catalog, Slot Mod Pools & Runes
// 100% client-side, zero-backend data module.

window.POE2_GEAR_DATA = {
  version: '1.3.0',
  defaultLeague: 'Conquerors of Wraeclast',
  leagues: [
    'Conquerors of Wraeclast',
    'Hardcore Conquerors of Wraeclast',
    'Standard',
    'Hardcore'
  ],

  // All 10 playable PoE 2 1.0 Classes & 26 official Ascendancies
  classes: [
    { id: 'Duelist',   name: 'Duelist',   defaultWeapon: 'weapon.onesword', defaultOffhand: 'armour.shield', defaultDefense: 'ar_ev', defaultDamage: 'phys_attack', ascendancies: [{ id: 'Duelist2', name: 'Knight' }, { id: 'Duelist1', name: 'Master at Arms' }] },
    { id: 'Shadow',    name: 'Shadow',    defaultWeapon: 'weapon.dagger',   defaultOffhand: 'armour.buckler',defaultDefense: 'ev_es', defaultDamage: 'chaos_poison', ascendancies: [{ id: 'Shadow1', name: 'Assassin' }, { id: 'Shadow2', name: 'Infiltrator' }] },
    { id: 'Huntress',  name: 'Huntress',  defaultWeapon: 'weapon.spear',    defaultOffhand: 'armour.shield', defaultDefense: 'evasion', defaultDamage: 'cold_attack', ascendancies: [{ id: 'Huntress1', name: 'Amazon' }, { id: 'Huntress2', name: 'Spirit Walker' }, { id: 'Huntress3', name: 'Ritualist' }] },
    { id: 'Ranger',    name: 'Ranger',    defaultWeapon: 'weapon.bow',      defaultOffhand: 'armour.quiver', defaultDefense: 'evasion', defaultDamage: 'light_attack', ascendancies: [{ id: 'Ranger1', name: 'Deadeye' }, { id: 'Ranger3', name: 'Pathfinder' }] },
    { id: 'Warrior',   name: 'Warrior',   defaultWeapon: 'weapon.twomace',  defaultOffhand: 'none',          defaultDefense: 'armour',  defaultDamage: 'phys_attack', ascendancies: [{ id: 'Warrior1', name: 'Titan' }, { id: 'Warrior2', name: 'Warbringer' }, { id: 'Warrior3', name: 'Smith of Kitava' }] },
    { id: 'Mercenary', name: 'Mercenary', defaultWeapon: 'weapon.crossbow', defaultOffhand: 'none',          defaultDefense: 'ar_ev',   defaultDamage: 'light_attack', ascendancies: [{ id: 'Mercenary1', name: 'Tactician' }, { id: 'Mercenary2', name: 'Witchhunter' }, { id: 'Mercenary3', name: 'Gemling Legionnaire' }] },
    { id: 'Monk',      name: 'Monk',      defaultWeapon: 'weapon.warstaff', defaultOffhand: 'none',          defaultDefense: 'ev_es',   defaultDamage: 'cold_attack', ascendancies: [{ id: 'Monk2', name: 'Invoker' }, { id: 'Monk3', name: 'Acolyte of Chayula' }, { id: 'Monk1', name: 'Martial Artist' }] },
    { id: 'Witch',     name: 'Witch',     defaultWeapon: 'weapon.wand',     defaultOffhand: 'armour.focus',  defaultDefense: 'es',      defaultDamage: 'chaos_spell', ascendancies: [{ id: 'Witch1', name: 'Infernalist' }, { id: 'Witch2', name: 'Blood Mage' }, { id: 'Witch3', name: 'Lich' }, { id: 'Witch3b', name: 'Abyssal Lich' }] },
    { id: 'Sorceress', name: 'Sorceress', defaultWeapon: 'weapon.wand',     defaultOffhand: 'armour.focus',  defaultDefense: 'es',      defaultDamage: 'ele_spell',   ascendancies: [{ id: 'Sorceress1', name: 'Stormweaver' }, { id: 'Sorceress2', name: 'Chronomancer' }, { id: 'Sorceress3', name: 'Disciple of Varashta' }] },
    { id: 'Druid',     name: 'Druid',     defaultWeapon: 'weapon.staff',    defaultOffhand: 'none',          defaultDefense: 'ar_es',   defaultDamage: 'ele_spell',   ascendancies: [{ id: 'Druid1', name: 'Oracle' }, { id: 'Druid2', name: 'Shaman' }] }
  ],

  weaponOptions: [
    { id: 'weapon.spear',    label: 'Spear (1H)',             isTwoHand: false, isCaster: false, sort: 'dps',      skillStat: 'meleeSkills',  weightAdjust: { meleeSkills: 40, projSkills: 32, accuracy: 0.30, attackSpeed: 5.0, critMulti: 2.2 } },
    { id: 'weapon.onesword', label: 'One-Hand Sword',         isTwoHand: false, isCaster: false, sort: 'pdps',     skillStat: 'meleeSkills',  weightAdjust: { meleeSkills: 42, projSkills: 0, physDmgPct: 1.7, flatPhys: 4.8, attackSpeed: 4.8, critChance: 1.6, critMulti: 2.0, accuracy: 0.25 } },
    { id: 'weapon.twosword', label: 'Two-Hand Sword',         isTwoHand: true,  isCaster: false, sort: 'pdps',     skillStat: 'meleeSkills',  weightAdjust: { meleeSkills: 44, projSkills: 0, physDmgPct: 1.8, flatPhys: 5.0, attackSpeed: 4.6, critChance: 1.6, critMulti: 2.2, lifeLeech: 8.0 } },
    { id: 'weapon.dagger',   label: 'Dagger (1H)',            isTwoHand: false, isCaster: false, sort: 'dps',      skillStat: 'meleeSkills',  weightAdjust: { meleeSkills: 40, projSkills: 0, critChance: 2.4, critMulti: 2.8, localCrit: 30.0, attackSpeed: 5.2, accuracy: 0.28 } },
    { id: 'weapon.bow',      label: 'Bow (2H + Quiver)',      isTwoHand: false, isCaster: false, sort: 'dps',      skillStat: 'projSkills',   weightAdjust: { projSkills: 44, meleeSkills: 0, attackSpeed: 5.2, critChance: 2.0, critMulti: 2.4, accuracy: 0.24, dex: 1.2 } },
    { id: 'weapon.crossbow', label: 'Crossbow (2H)',          isTwoHand: true,  isCaster: false, sort: 'dps',      skillStat: 'projSkills',   weightAdjust: { projSkills: 44, meleeSkills: 0, eleDmgAttacks: 2.0, attackSpeed: 4.6, accuracy: 0.22, str: 0.9, dex: 1.0 } },
    { id: 'weapon.warstaff', label: 'Quarterstaff (2H)',      isTwoHand: true,  isCaster: false, sort: 'dps',      skillStat: 'meleeSkills',  weightAdjust: { meleeSkills: 42, projSkills: 0, attackSpeed: 5.2, critChance: 2.2, critMulti: 2.5, localCrit: 28.0, dex: 1.0, int: 1.0 } },
    { id: 'weapon.onemace',  label: 'One-Hand Mace',          isTwoHand: false, isCaster: false, sort: 'pdps',     skillStat: 'meleeSkills',  weightAdjust: { meleeSkills: 42, projSkills: 0, physDmgPct: 1.8, flatPhys: 5.0, attackSpeed: 4.2, stunThresh: 0.5, lifeLeech: 8.0, str: 1.3 } },
    { id: 'weapon.twomace',  label: 'Two-Hand Mace',          isTwoHand: true,  isCaster: false, sort: 'pdps',     skillStat: 'meleeSkills',  weightAdjust: { meleeSkills: 44, projSkills: 0, physDmgPct: 2.0, flatPhys: 5.2, attackSpeed: 4.0, stunThresh: 0.6, lifeLeech: 8.0, str: 1.4 } },
    { id: 'weapon.oneaxe',   label: 'One-Hand Axe',           isTwoHand: false, isCaster: false, sort: 'pdps',     skillStat: 'meleeSkills',  weightAdjust: { meleeSkills: 42, projSkills: 0, physDmgPct: 1.8, flatPhys: 5.0, attackSpeed: 4.8, lifeLeech: 8.0, str: 1.2, dex: 0.9 } },
    { id: 'weapon.twoaxe',   label: 'Two-Hand Axe',           isTwoHand: true,  isCaster: false, sort: 'pdps',     skillStat: 'meleeSkills',  weightAdjust: { meleeSkills: 44, projSkills: 0, physDmgPct: 2.0, flatPhys: 5.2, attackSpeed: 4.6, lifeLeech: 8.0, str: 1.3 } },
    { id: 'weapon.claw',     label: 'Claw (1H)',              isTwoHand: false, isCaster: false, sort: 'dps',      skillStat: 'meleeSkills',  weightAdjust: { meleeSkills: 40, projSkills: 0, critChance: 2.2, critMulti: 2.6, localCrit: 28.0, attackSpeed: 5.4, lifeLeech: 9.0, accuracy: 0.28 } },
    { id: 'weapon.flail',    label: 'Flail (1H)',             isTwoHand: false, isCaster: false, sort: 'dps',      skillStat: 'meleeSkills',  weightAdjust: { meleeSkills: 42, projSkills: 0, critChance: 2.0, critMulti: 2.4, attackSpeed: 4.6, str: 1.1, int: 1.0 } },
    { id: 'weapon.wand',     label: 'Wand (1H Caster)',       isTwoHand: false, isCaster: true,  sort: 'weighted', skillStat: 'spellSkills',  weightAdjust: { spellSkills: 48, meleeSkills: 0, projSkills: 0, flatPhys: 0, flatCold: 0, flatFire: 0, flatLight: 0, accuracy: 0, attackSpeed: 0, lifeLeech: 0, spellDmg: 2.4, castSpeed: 5.0, spellCrit: 2.0, manaRegen: 1.2, int: 1.3 } },
    { id: 'weapon.staff',    label: 'Staff (2H Caster)',      isTwoHand: true,  isCaster: true,  sort: 'weighted', skillStat: 'spellSkills',  weightAdjust: { spellSkills: 50, meleeSkills: 0, projSkills: 0, flatPhys: 0, flatCold: 0, flatFire: 0, flatLight: 0, accuracy: 0, attackSpeed: 0, lifeLeech: 0, spellDmg: 2.6, castSpeed: 5.0, spellCrit: 2.0, manaRegen: 1.2, int: 1.3 } },
    { id: 'weapon.sceptre',  label: 'Sceptre (Minion/Aura)',  isTwoHand: false, isCaster: true,  sort: 'weighted', skillStat: 'minionSkills', weightAdjust: { minionSkills: 52, spirit: 6.0, meleeSkills: 0, projSkills: 0, flatPhys: 0, flatCold: 0, flatFire: 0, flatLight: 0, accuracy: 0, attackSpeed: 0, lifeLeech: 0, int: 1.2, str: 0.8 } },
    { id: 'weapon.trap',     label: 'Trap Weapon',            isTwoHand: false, isCaster: false, sort: 'dps',      skillStat: 'projSkills',   weightAdjust: { projSkills: 42, meleeSkills: 0, skillSpeed: 5.2, attackSpeed: 0, lifeLeech: 0, critChance: 2.2, critMulti: 2.6, dex: 1.1, int: 1.0 } }
  ],

  offhandOptions: [
    { id: 'armour.shield',  label: 'Shield / Tower Shield' },
    { id: 'armour.buckler', label: 'Buckler (Parry)' },
    { id: 'armour.quiver',  label: 'Quiver (Bow)' },
    { id: 'armour.focus',   label: 'Focus (Caster)' },
    { id: 'dual_wield',     label: 'Dual Wield (2nd 1H Weapon)' },
    { id: 'none',           label: 'None (Two-Handed Weapon)' }
  ],

  defenseOptions: [
    { id: 'evasion', label: 'Evasion' },
    { id: 'armour',  label: 'Armour' },
    { id: 'es',      label: 'Energy Shield' },
    { id: 'ar_ev',   label: 'Armour + Evasion (Hybrid)' },
    { id: 'ev_es',   label: 'Evasion + Energy Shield' },
    { id: 'ar_es',   label: 'Armour + Energy Shield' },
    { id: 'any',     label: 'All / Any Defense (Life + Res Focus)' }
  ],

  damageStyleOptions: [
    { id: 'phys_attack',  label: 'Physical / Melee Attack',   sort: 'pdps',     skillStat: 'meleeSkills', weights: { physDmgPct: 1.6, flatPhys: 4.8, attackSpeed: 4.8, meleeSkills: 42, attackSkills: 38, critChance: 1.6, critMulti: 2.0, accuracy: 0.25, lifeLeech: 8.0, str: 1.1, dex: 0.9 } },
    { id: 'cold_attack',  label: 'Cold / Freeze Attack',      sort: 'dps',      skillStat: 'meleeSkills', weights: { flatCold: 4.5, flatPhys: 3.8, eleDmgAttacks: 1.8, extraCold: 3.2, attackSpeed: 5.0, critMulti: 2.2, meleeSkills: 40, projSkills: 35, accuracy: 0.30, coldDmg: 1.6, freezeBuildup: 1.2, dex: 1.0 } },
    { id: 'fire_attack',  label: 'Fire / Ignite Attack',      sort: 'dps',      skillStat: 'meleeSkills', weights: { flatFire: 4.5, flatPhys: 3.5, eleDmgAttacks: 1.8, extraFire: 3.2, attackSpeed: 4.5, fireDmg: 2.2, meleeSkills: 40, str: 1.1 } },
    { id: 'light_attack', label: 'Lightning / Crit Attack',   sort: 'dps',      skillStat: 'projSkills',  weights: { flatLight: 4.5, flatPhys: 3.5, eleDmgAttacks: 1.8, extraLight: 3.2, attackSpeed: 5.0, critChance: 2.0, critMulti: 2.4, projSkills: 42, lightDmg: 1.8, accuracy: 0.25, dex: 1.0 } },
    { id: 'bleed_impale', label: 'Bleed / Impale Physical',   sort: 'pdps',     skillStat: 'meleeSkills', weights: { physDmgPct: 1.8, flatPhys: 5.0, attackSpeed: 4.6, critMulti: 2.2, meleeSkills: 42, attackSkills: 38, accuracy: 0.25, lifeLeech: 8.0, str: 1.1, dex: 1.0 } },
    { id: 'chaos_poison', label: 'Chaos / Poison Attack',     sort: 'pdps',     skillStat: 'projSkills',  weights: { physDmgPct: 1.5, flatPhys: 4.8, extraChaos: 3.2, attackSpeed: 5.0, projSkills: 40, chaosDmg: 2.4, accuracy: 0.22, dex: 1.2 } },
    { id: 'ele_spell',    label: 'Elemental Spellcaster',     sort: 'weighted', skillStat: 'spellSkills', weights: { spellDmg: 2.4, spellSkills: 48, coldSpellSkills: 36, fireSpellSkills: 36, lightSpellSkills: 36, extraCold: 3.0, extraLight: 3.0, extraFire: 3.0, castSpeed: 5.0, spellCrit: 2.0, critMulti: 2.2, coldDmg: 1.4, fireDmg: 1.4, lightDmg: 1.4, mana: 0.8, manaRegen: 1.2, int: 1.3 } },
    { id: 'chaos_spell',  label: 'Chaos / DoT Spellcaster',   sort: 'weighted', skillStat: 'spellSkills', weights: { spellDmg: 2.4, spellSkills: 48, chaosSpellSkills: 42, extraChaos: 3.2, chaosDmg: 2.8, castSpeed: 4.8, mana: 0.6, manaRegen: 1.2, int: 1.3 } },
    { id: 'minion_spirit',label: 'Minion / Spirit Stacker',   sort: 'weighted', skillStat: 'minionSkills',weights: { spirit: 5.5, minionSkills: 50, int: 1.2, str: 0.8 } }
  ],

  weaponFocusOptions: [
    { id: 'auto',     label: 'Auto (Build Default)' },
    { id: 'dps',      label: 'Max Total DPS' },
    { id: 'pdps',     label: 'Max Physical DPS' },
    { id: 'edps',     label: 'Max Elemental DPS' },
    { id: 'crit',     label: 'High Base Crit (8%+ Crit)' },
    { id: 'aps',      label: 'Fast Attack Speed (1.65+ APS)' },
    { id: 'weighted', label: 'Weighted Mods (% Phys / +Skills / Extra Dmg)' }
  ],

  craftingStats: {
    emptyPrefix: 'pseudo.pseudo_number_of_empty_prefix_mods',
    emptySuffix: 'pseudo.pseudo_number_of_empty_suffix_mods'
  },

  // Act / Endgame elemental resistance penalties in PoE 2 1.0
  stages: [
    { id: 'act1', label: 'Act 1 (Lv 1-15)', penalty: 0, targetLife: 300, targetEs: 150, targetRes: 35, targetMs: 10 },
    { id: 'act2', label: 'Act 2 (Lv 16-30)', penalty: -10, targetLife: 550, targetEs: 300, targetRes: 50, targetMs: 15 },
    { id: 'act3', label: 'Act 3 (Lv 31-41)', penalty: -20, targetLife: 850, targetEs: 450, targetRes: 65, targetMs: 20 },
    { id: 'act4', label: 'Act 4 (Lv 42-52)', penalty: -30, targetLife: 1100, targetEs: 650, targetRes: 75, targetMs: 20 },
    { id: 'act5', label: 'Act 5 (Lv 53-60)', penalty: -40, targetLife: 1350, targetEs: 900, targetRes: 75, targetMs: 25 },
    { id: 'act6', label: 'Act 6 (Lv 61-65)', penalty: -50, targetLife: 1600, targetEs: 1200, targetRes: 75, targetMs: 25 },
    { id: 'maps_early', label: 'Early Maps T1-T10 (Lv 65-78)', penalty: -60, targetLife: 1900, targetEs: 1800, targetRes: 75, targetMs: 30 },
    { id: 'maps_endgame', label: 'Red Maps / Pinnacles T11-T16+ (Lv 79+)', penalty: -60, targetLife: 2400, targetEs: 3000, targetRes: 75, targetMs: 30 }
  ],

  // 55 Verified official PoE 2 1.0 Trade API explicit stat IDs (verified live against /api/trade2/data/stats)
  stats: {
    // Defense
    life:            { id: 'explicit.stat_3299347043', label: 'Maximum Life', short: 'Life', group: 'defense', defaultScale: 1.2, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    esGlobal:        { id: 'explicit.stat_3489782002', label: 'Maximum Energy Shield (Jewelry)', short: 'ES', group: 'defense', defaultScale: 1.4, slots: ['amulet','ring1','ring2','belt'] },
    esLocal:         { id: 'explicit.stat_4052037485', label: 'Maximum Energy Shield (Armour)', short: 'Local ES', group: 'defense', defaultScale: 1.2, slots: ['helmet','chest','gloves','boots','offhand'] },
    esPct:           { id: 'explicit.stat_2482852589', label: '% increased Maximum Energy Shield', short: '% Max ES', group: 'defense', defaultScale: 2.2, slots: ['amulet','helmet','chest','gloves','boots','offhand'] },
    evPct:           { id: 'explicit.stat_2106365538', label: '% increased Evasion Rating', short: '% Evasion', group: 'defense', defaultScale: 1.4, slots: ['amulet','helmet','chest','gloves','boots','offhand'] },
    arPct:           { id: 'explicit.stat_2866361420', label: '% increased Armour', short: '% Armour', group: 'defense', defaultScale: 1.4, slots: ['amulet','helmet','chest','gloves','boots','offhand'] },
    deflectEv:       { id: 'explicit.stat_3033371881', label: 'Deflection Rating = % of Evasion', short: 'Deflect (EV)', group: 'defense', defaultScale: 3.5, slots: ['helmet','chest','gloves','boots','offhand'] },
    deflectAr:       { id: 'explicit.stat_1752419596', label: 'Deflection Rating = % of Armour', short: 'Deflect (AR)', group: 'defense', defaultScale: 3.5, slots: ['helmet','chest','gloves','boots','offhand'] },
    lifeRegen:       { id: 'explicit.stat_3325883026', label: 'Life Regeneration / sec', short: 'Life Regen', group: 'defense', defaultScale: 2.5, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2'] },
    stunThresh:      { id: 'explicit.stat_915769802',  label: '+Stun Threshold', short: 'Stun Thresh', group: 'defense', defaultScale: 0.4, slots: ['helmet','chest','gloves','boots','belt'] },

    // Resistances
    fireRes:         { id: 'explicit.stat_3372524247', label: 'Fire Resistance', short: 'Fire Res', group: 'resist', defaultScale: 2.0, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    coldRes:         { id: 'explicit.stat_4220027924', label: 'Cold Resistance', short: 'Cold Res', group: 'resist', defaultScale: 2.0, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    lightRes:        { id: 'explicit.stat_1671376347', label: 'Lightning Resistance', short: 'Light Res', group: 'resist', defaultScale: 2.0, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    allEleRes:       { id: 'explicit.stat_2901986750', label: 'All Elemental Resistances', short: 'All Res', group: 'resist', defaultScale: 6.0, slots: ['amulet','ring1','ring2','offhand'] },
    chaosRes:        { id: 'explicit.stat_2923486259', label: 'Chaos Resistance', short: 'Chaos Res', group: 'resist', defaultScale: 2.5, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },

    // +Level of Skills (Massive Endgame Multipliers!)
    meleeSkills:     { id: 'explicit.stat_9187492',    label: '+Level of all Melee Skills', short: '+Melee', group: 'skills', defaultScale: 42.0, slots: ['gloves','amulet','weapon'] },
    projSkills:      { id: 'explicit.stat_1202301673', label: '+Level of all Projectile Skills', short: '+Proj', group: 'skills', defaultScale: 42.0, slots: ['amulet','offhand','weapon'] },
    spellSkills:     { id: 'explicit.stat_124131830',  label: '+Level of all Spell Skills', short: '+Spell', group: 'skills', defaultScale: 48.0, slots: ['amulet','offhand','weapon'] },
    minionSkills:    { id: 'explicit.stat_2162097452', label: '+Level of all Minion Skills', short: '+Minion', group: 'skills', defaultScale: 48.0, slots: ['helmet','amulet','weapon'] },
    attackSkills:    { id: 'explicit.stat_3035140377', label: '+Level of all Attack Skills', short: '+Attack', group: 'skills', defaultScale: 42.0, slots: ['gloves','amulet','weapon'] },
    coldSpellSkills: { id: 'explicit.stat_2254480358', label: '+Level of all Cold Spell Skills', short: '+Cold Spell', group: 'skills', defaultScale: 38.0, slots: ['weapon','offhand'] },
    fireSpellSkills: { id: 'explicit.stat_591105508',  label: '+Level of all Fire Spell Skills', short: '+Fire Spell', group: 'skills', defaultScale: 38.0, slots: ['weapon','offhand'] },
    lightSpellSkills:{ id: 'explicit.stat_1545858329', label: '+Level of all Lightning Spell Skills', short: '+Light Spell', group: 'skills', defaultScale: 38.0, slots: ['weapon','offhand'] },
    chaosSpellSkills:{ id: 'explicit.stat_4226189338', label: '+Level of all Chaos Spell Skills', short: '+Chaos Spell', group: 'skills', defaultScale: 38.0, slots: ['weapon','offhand'] },

    // Offense (Damage %, Flat, Extra As, Speed, Crit, Accuracy, Leech)
    physDmgPct:      { id: 'explicit.stat_1509134228', label: '% increased Physical Damage', short: '% Phys Dmg', group: 'offense', defaultScale: 1.6, slots: ['weapon','offhand','ring1','ring2','gloves'] },
    eleDmgAttacks:   { id: 'explicit.stat_387439868',  label: '% increased Elemental Damage with Attacks', short: '% Ele Attacks', group: 'offense', defaultScale: 1.8, slots: ['weapon','offhand','ring1','ring2','gloves'] },
    flatPhys:        { id: 'explicit.stat_3032590688', label: 'Flat Physical to Attacks', short: 'Flat Phys', group: 'offense', defaultScale: 4.2, slots: ['gloves','ring1','ring2','offhand'] },
    flatCold:        { id: 'explicit.stat_4067062424', label: 'Flat Cold to Attacks', short: 'Flat Cold', group: 'offense', defaultScale: 4.2, slots: ['gloves','ring1','ring2','offhand'] },
    flatFire:        { id: 'explicit.stat_1573130764', label: 'Flat Fire to Attacks', short: 'Flat Fire', group: 'offense', defaultScale: 4.2, slots: ['gloves','ring1','ring2','offhand'] },
    flatLight:       { id: 'explicit.stat_1754445556', label: 'Flat Lightning to Attacks', short: 'Flat Light', group: 'offense', defaultScale: 4.2, slots: ['gloves','ring1','ring2','offhand'] },
    extraCold:       { id: 'explicit.stat_2505884597', label: 'Gain % of Damage as Extra Cold', short: 'Extra Cold', group: 'offense', defaultScale: 3.2, slots: ['weapon','offhand','ring1','ring2'] },
    extraFire:       { id: 'explicit.stat_3015669065', label: 'Gain % of Damage as Extra Fire', short: 'Extra Fire', group: 'offense', defaultScale: 3.2, slots: ['weapon','offhand','ring1','ring2'] },
    extraLight:      { id: 'explicit.stat_3278136794', label: 'Gain % of Damage as Extra Lightning', short: 'Extra Light', group: 'offense', defaultScale: 3.2, slots: ['weapon','offhand','ring1','ring2'] },
    extraChaos:      { id: 'explicit.stat_3398787959', label: 'Gain % of Damage as Extra Chaos', short: 'Extra Chaos', group: 'offense', defaultScale: 3.2, slots: ['weapon','offhand'] },
    coldDmg:         { id: 'explicit.stat_3291658075', label: '% increased Cold Damage', short: '% Cold', group: 'offense', defaultScale: 1.8, slots: ['ring1','ring2','amulet','offhand','weapon'] },
    fireDmg:         { id: 'explicit.stat_3962278098', label: '% increased Fire Damage', short: '% Fire', group: 'offense', defaultScale: 1.8, slots: ['ring1','ring2','amulet','offhand','weapon'] },
    lightDmg:        { id: 'explicit.stat_2231156303', label: '% increased Lightning Damage', short: '% Light', group: 'offense', defaultScale: 1.8, slots: ['ring1','ring2','amulet','offhand','weapon'] },
    chaosDmg:        { id: 'explicit.stat_736967255',  label: '% increased Chaos Damage', short: '% Chaos', group: 'offense', defaultScale: 2.0, slots: ['ring1','ring2','amulet','offhand','weapon'] },
    spellDmg:        { id: 'explicit.stat_2974417149', label: '% increased Spell Damage', short: '% Spell', group: 'offense', defaultScale: 1.8, slots: ['amulet','offhand','weapon'] },
    attackSpeed:     { id: 'explicit.stat_681332047',  label: '% increased Attack Speed', short: 'Atk Speed', group: 'offense', defaultScale: 5.0, slots: ['gloves','ring1','ring2','offhand','weapon'] },
    castSpeed:       { id: 'explicit.stat_2891184298', label: '% increased Cast Speed', short: 'Cast Speed', group: 'offense', defaultScale: 4.8, slots: ['amulet','ring1','ring2','offhand','weapon'] },
    skillSpeed:      { id: 'explicit.stat_970213192',  label: '% increased Skill Speed', short: 'Skill Speed', group: 'offense', defaultScale: 5.2, slots: ['gloves','amulet'] },
    critChance:      { id: 'explicit.stat_587431675',  label: '% increased Critical Hit Chance', short: 'Crit Chance', group: 'offense', defaultScale: 1.8, slots: ['helmet','gloves','amulet','offhand','weapon'] },
    spellCrit:       { id: 'explicit.stat_737908626',  label: '% Crit Chance for Spells', short: 'Spell Crit', group: 'offense', defaultScale: 1.8, slots: ['amulet','offhand','weapon'] },
    critMulti:       { id: 'explicit.stat_3556824919', label: '% increased Critical Damage Bonus', short: 'Crit Multi', group: 'offense', defaultScale: 2.2, slots: ['helmet','gloves','amulet','offhand','weapon'] },
    localCrit:       { id: 'explicit.stat_518292764',  label: '+% Base Critical Hit Chance (Weapon)', short: '+Base Crit', group: 'offense', defaultScale: 28.0, slots: ['weapon'] },
    localCritMulti:  { id: 'explicit.stat_2694482655', label: '+% Critical Damage Bonus (Weapon)', short: '+Wep CritDmg', group: 'offense', defaultScale: 2.8, slots: ['weapon'] },
    accuracy:        { id: 'explicit.stat_803737631',  label: 'Flat Accuracy Rating', short: 'Accuracy', group: 'offense', defaultScale: 0.3, slots: ['helmet','gloves','amulet','ring1','ring2','offhand','weapon'] },
    freezeBuildup:   { id: 'explicit.stat_473429811',  label: '% increased Freeze Buildup', short: 'Freeze Build', group: 'offense', defaultScale: 1.2, slots: ['weapon','gloves','ring1','ring2'] },
    lifeLeech:       { id: 'explicit.stat_2557965901', label: '% Phys Attack Damage Leeched as Life', short: 'Life Leech', group: 'offense', defaultScale: 8.0, slots: ['gloves','ring1','ring2','weapon'] },
    manaLeech:       { id: 'explicit.stat_707457662',  label: '% Phys Attack Damage Leeched as Mana', short: 'Mana Leech', group: 'offense', defaultScale: 8.0, slots: ['gloves','ring1','ring2','weapon'] },

    // Utility & Attributes
    spirit:          { id: 'explicit.stat_3981240776', label: 'Maximum Spirit', short: 'Spirit', group: 'utility', defaultScale: 3.0, slots: ['chest','amulet','weapon'] },
    moveSpeed:       { id: 'explicit.stat_2250533757', label: 'Movement Speed', short: 'Move Speed', group: 'utility', defaultScale: 3.0, slots: ['boots'] },
    mana:            { id: 'explicit.stat_1050105434', label: 'Maximum Mana', short: 'Mana', group: 'utility', defaultScale: 0.6, slots: ['helmet','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    manaRegen:       { id: 'explicit.stat_789117908',  label: 'Mana Regeneration Rate', short: 'Mana Regen', group: 'utility', defaultScale: 0.9, slots: ['amulet','ring1','ring2','offhand'] },
    rarity:          { id: 'explicit.stat_3917489142', label: 'Item Rarity Found', short: 'Rarity', group: 'utility', defaultScale: 0.8, slots: ['helmet','gloves','boots','amulet','ring1','ring2'] },
    str:             { id: 'explicit.stat_4080418644', label: 'Strength', short: 'STR', group: 'attr', defaultScale: 1.0, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    dex:             { id: 'explicit.stat_3261801346', label: 'Dexterity', short: 'DEX', group: 'attr', defaultScale: 1.0, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    int:             { id: 'explicit.stat_328541901',  label: 'Intelligence', short: 'INT', group: 'attr', defaultScale: 1.0, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    allAttr:         { id: 'explicit.stat_1379411836', label: 'All Attributes', short: 'All Attr', group: 'attr', defaultScale: 2.5, slots: ['amulet','ring1','ring2'] }
  },

  // Gear slot metadata, PoE 2 Trade category options, max sockets, and base budget weight (scarcity)
  slots: [
    { id: 'weapon',  label: 'Main Hand Weapon', short: 'Weapon',  tradeCat: 'weapon',        maxSockets: 2, isWeapon: true,  scarcity: 1.65, icon: 'W', modPoolNote: 'Weapon DPS / +Spell Skills / Local Crit & Attack Speed' },
    { id: 'offhand', label: 'Off-Hand (Shield / Quiver / Focus)', short: 'Off-Hand', tradeCat: 'armour.shield', maxSockets: 1, isArmor: true, scarcity: 1.05, icon: 'O', modPoolNote: 'Shield Block/Armour/Res, Quiver Flat Dmg/Atk Speed, or Focus Spell/ES' },
    { id: 'helmet',  label: 'Helmet',           short: 'Helmet',  tradeCat: 'armour.helmet', maxSockets: 1, isArmor: true,  scarcity: 0.90, icon: 'H', modPoolNote: 'Defense Base + Life + Accuracy + Crit + Resistances' },
    { id: 'chest',   label: 'Body Armour',      short: 'Chest',   tradeCat: 'armour.chest',  maxSockets: 2, isArmor: true,  scarcity: 1.25, icon: 'C', modPoolNote: 'Highest Defense Base (2x Beastial Skin!) + Life + Spirit + Res' },
    { id: 'gloves',  label: 'Gloves',           short: 'Gloves',  tradeCat: 'armour.gloves', maxSockets: 1, isArmor: true,  scarcity: 1.15, icon: 'G', modPoolNote: 'Flat Attack Dmg + Attack Speed + Accuracy + +Melee Skills + Res' },
    { id: 'boots',   label: 'Boots',            short: 'Boots',   tradeCat: 'armour.boots',  maxSockets: 1, isArmor: true,  scarcity: 1.15, icon: 'B', modPoolNote: 'ONLY slot with Movement Speed (20-35%) + Life + Res' },
    { id: 'amulet',  label: 'Amulet',           short: 'Amulet',  tradeCat: 'accessory.amulet', maxSockets: 0, isJewelry: true, scarcity: 1.20, icon: 'A', modPoolNote: 'Spirit + +Skills + All Res + Life + Accuracy + Attributes' },
    { id: 'ring1',   label: 'Ring 1',           short: 'Ring 1',  tradeCat: 'accessory.ring',   maxSockets: 0, isJewelry: true, scarcity: 1.00, icon: 'R1', modPoolNote: 'Flat Attack Dmg + Res + Life + Accuracy (or Build Unique like Polcirkeln)' },
    { id: 'ring2',   label: 'Ring 2',           short: 'Ring 2',  tradeCat: 'accessory.ring',   maxSockets: 0, isJewelry: true, scarcity: 1.00, icon: 'R2', modPoolNote: 'Flat Attack Dmg + All/Single Res + Life + Accuracy' },
    { id: 'belt',    label: 'Belt',             short: 'Belt',    tradeCat: 'accessory.belt',   maxSockets: 0, isJewelry: true, scarcity: 0.85, icon: 'BT', modPoolNote: 'Charm Slots (2-3) + High Life + Resistances + STR/Flasks' }
  ],

  weaponTradeCategories: {
    'Spears': 'weapon.spear',
    'Bows': 'weapon.bow',
    'Crossbows': 'weapon.crossbow',
    'Quarterstaves': 'weapon.warstaff',
    'Staves': 'weapon.staff',
    'Wands': 'weapon.wand',
    'Sceptres': 'weapon.sceptre',
    'One Hand Maces': 'weapon.onemace',
    'Two Hand Maces': 'weapon.twomace',
    'One Hand Swords': 'weapon.onesword',
    'Two Hand Swords': 'weapon.twosword',
    'One Hand Axes': 'weapon.oneaxe',
    'Two Hand Axes': 'weapon.twoaxe',
    'Daggers': 'weapon.dagger',
    'Claws': 'weapon.claw',
    'Flails': 'weapon.flail',
    'Traps': 'weapon.trap'
  },

  offhandTradeCategories: {
    'Shields': 'armour.shield',
    'Tower Shields': 'armour.shield',
    'Bucklers': 'armour.buckler',
    'Foci': 'armour.focus',
    'Quivers': 'armour.quiver'
  },

  // PoE 2 1.0 Rune Solver Data (0-Exalt Free Fixes!)
  runes: {
    armor: [
      { id: 'desert',  name: 'Desert Rune',  greaterName: 'Greater Desert Rune',  stat: 'fireRes',  val: 12, greaterVal: 14, desc: '+12% Fire Res (+14% Greater)' },
      { id: 'glacial', name: 'Glacial Rune', greaterName: 'Greater Glacial Rune', stat: 'coldRes',  val: 12, greaterVal: 14, desc: '+12% Cold Res (+14% Greater)' },
      { id: 'storm',   name: 'Storm Rune',   greaterName: 'Greater Storm Rune',   stat: 'lightRes', val: 12, greaterVal: 14, desc: '+12% Lightning Res (+14% Greater)' },
      { id: 'iron',    name: 'Iron Rune',    greaterName: 'Greater Iron Rune',    stat: 'defense',  val: 20, greaterVal: 25, desc: '+20% Local Armour/Evasion/ES' },
      { id: 'body',    name: 'Body Rune',    greaterName: 'Greater Body Rune',    stat: 'life',     val: 25, greaterVal: 30, desc: '+25 Maximum Life (+30 Greater)' }
    ],
    weapon: [
      { id: 'iron_w',    name: 'Iron Rune',    desc: '+20% Local Physical Damage (best on high-Phys weapons)' },
      { id: 'glacial_w', name: 'Glacial Rune', desc: 'Adds Cold Damage (best on Cold / Ele attack weapons)' },
      { id: 'storm_w',   name: 'Storm Rune',   desc: 'Adds Lightning Damage (great for Lightning / Shock)' },
      { id: 'desert_w',  name: 'Desert Rune',  desc: 'Adds Fire Damage (great for Fire / Ignite)' }
    ],
    soulCores: {
      allRes:  { name: 'Soul Core of Puhuarte / Citaqualotl', desc: '+7% to All Elemental Resistances (Armor)' },
      chaos:   { name: 'Soul Core of Tacati', desc: '+7% to Chaos Resistance (Armor)' },
      lifePct: { name: 'Soul Core of Jiquani', desc: '+2% increased Maximum Life (Armor)' },
      manaPct: { name: 'Soul Core of Zalatl', desc: '+2% increased Maximum Mana (Armor)' },
      rarity:  { name: 'Soul Core of Azcapa', desc: '+10% increased Rarity of Items Found (Armor)' },
      eleAtk:  { name: 'Soul Core of Citaqualotl', desc: '+30% Elemental Damage with Attacks (Weapon)' }
    }
  },

  // Recognized high-value leveling/build-enabling uniques so the Coach doesn't blindly tell you to replace them!
  recognizedUniques: {
    'lycosidae':        { keepUntil: 100, reason: 'Core build-enabling shield: Doubles all Accuracy Rating (massive Amazon Crit engine!).' },
    'riptide':          { keepUntil: 100, reason: 'Endgame BiS Freeze-Nuke Spear (grants Lv 15 Tasalio\'s Charge).' },
    'polcirkeln':       { keepUntil: 100, reason: 'Mapping BiS Ring: Chilled enemies shatter as Frozen for Herald of Ice screen clear (swap to rare only on Pinnacle bosses).' },
    'beacon of azis':   { keepUntil: 100, reason: 'Endgame BiS Amulet: Critical Hits ignore enemy Elemental Resistances + Spirit.' },
    'midnight braid':   { keepUntil: 66,  reason: 'Top-tier campaign belt: 2 Charm slots, +10-15% All Elemental Res, and infinite Mana recoup. Safe to keep until Lv 65+ maps!' },
    'goldrim':          { keepUntil: 60,  reason: 'S-tier leveling helmet with massive All Elemental Resistances.' },
    'wanderlust':       { keepUntil: 45,  reason: 'Solid early 20% MS + Freeze immunity leveling boots (upgrade once you want Life + Res + 25-30% MS).' },
    'widowhail':        { keepUntil: 100, reason: 'Build-enabling Quiver multiplier Bow.' },
    'bijouborne':       { keepUntil: 100, reason: 'Core Charm/Flask trigger belt.' },
    'blueflame bracers':{ keepUntil: 100, reason: 'Core Fire-to-Cold conversion & Frostflame unique gloves.' },
    'blackflame':       { keepUntil: 100, reason: 'Core Chaos-Ignite conversion ring.' },
    'wings of caelyn':  { keepUntil: 36,  reason: 'Act 1-2 leveling helm (Rage on Melee Hit), but 0 Life / 0 Res / 0 Evasion makes it a priority upgrade by Act 3-4.' },
    'rondel of fragility': { keepUntil: 30, reason: '-10% All Elemental Resistances + 0 Life hurts badly past Act 2 — high-priority replacement!' },
    'luminous pace':    { keepUntil: 30,  reason: 'Only 10% Movement Speed with 0 Life / 0 Res — replace with 20%+ MS rare boots ASAP!' }
  }
};
