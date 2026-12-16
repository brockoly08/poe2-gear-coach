// PoE 2 1.0 Gear Upgrade Coach — Verified Trade Stat Catalog, Slot Mod Pools & Runes
// 100% client-side, zero-backend data module.

window.POE2_GEAR_DATA = {
  version: '1.0.0',
  defaultLeague: 'Conquerors of Wraeclast',
  leagues: [
    'Conquerors of Wraeclast',
    'Hardcore Conquerors of Wraeclast',
    'Standard',
    'Hardcore'
  ],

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

  // Verified official PoE 2 Trade API explicit stat IDs
  // `norm` scales a typical mid-tier roll to ~50 weighted points when weight = 1.0
  stats: {
    life:         { id: 'explicit.stat_3299347043', label: 'Maximum Life', short: 'Life', group: 'defense', defaultScale: 1.2, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    esGlobal:     { id: 'explicit.stat_3489782002', label: 'Maximum Energy Shield (Jewelry)', short: 'ES', group: 'defense', defaultScale: 1.4, slots: ['amulet','ring1','ring2','belt'] },
    esLocal:      { id: 'explicit.stat_4052037485', label: 'Maximum Energy Shield (Armour)', short: 'Local ES', group: 'defense', defaultScale: 1.2, slots: ['helmet','chest','gloves','boots','offhand'] },
    spirit:       { id: 'explicit.stat_3981240776', label: 'Maximum Spirit', short: 'Spirit', group: 'utility', defaultScale: 3.0, slots: ['chest','amulet','weapon'] },
    fireRes:      { id: 'explicit.stat_3372524247', label: 'Fire Resistance', short: 'Fire Res', group: 'resist', defaultScale: 2.0, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    coldRes:      { id: 'explicit.stat_4220027924', label: 'Cold Resistance', short: 'Cold Res', group: 'resist', defaultScale: 2.0, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    lightRes:     { id: 'explicit.stat_1671376347', label: 'Lightning Resistance', short: 'Light Res', group: 'resist', defaultScale: 2.0, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    allEleRes:    { id: 'explicit.stat_2901986750', label: 'All Elemental Resistances', short: 'All Res', group: 'resist', defaultScale: 6.0, slots: ['amulet','ring1','ring2','offhand'] },
    chaosRes:     { id: 'explicit.stat_2923486259', label: 'Chaos Resistance', short: 'Chaos Res', group: 'resist', defaultScale: 2.5, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    moveSpeed:    { id: 'explicit.stat_2250533757', label: 'Movement Speed', short: 'Move Speed', group: 'utility', defaultScale: 3.0, slots: ['boots'] },
    accuracy:     { id: 'explicit.stat_803737631',  label: 'Flat Accuracy Rating', short: 'Accuracy', group: 'offense', defaultScale: 0.3, slots: ['helmet','gloves','amulet','ring1','ring2','offhand'] },
    attackSpeed:  { id: 'explicit.stat_681332047',  label: 'Attack Speed', short: 'Atk Speed', group: 'offense', defaultScale: 5.0, slots: ['gloves','ring1','ring2','offhand'] },
    castSpeed:    { id: 'explicit.stat_2891184298', label: 'Cast Speed', short: 'Cast Speed', group: 'offense', defaultScale: 4.5, slots: ['amulet','ring1','ring2','offhand','weapon'] },
    flatCold:     { id: 'explicit.stat_4067062424', label: 'Flat Cold to Attacks', short: 'Flat Cold', group: 'offense', defaultScale: 4.0, slots: ['gloves','ring1','ring2','offhand'] },
    flatPhys:     { id: 'explicit.stat_3032590688', label: 'Flat Physical to Attacks', short: 'Flat Phys', group: 'offense', defaultScale: 4.0, slots: ['gloves','ring1','ring2','offhand'] },
    flatFire:     { id: 'explicit.stat_1573130764', label: 'Flat Fire to Attacks', short: 'Flat Fire', group: 'offense', defaultScale: 4.0, slots: ['gloves','ring1','ring2','offhand'] },
    flatLight:    { id: 'explicit.stat_1754445556', label: 'Flat Lightning to Attacks', short: 'Flat Light', group: 'offense', defaultScale: 4.0, slots: ['gloves','ring1','ring2','offhand'] },
    coldDmg:      { id: 'explicit.stat_3291658075', label: '% Cold Damage', short: '% Cold', group: 'offense', defaultScale: 2.0, slots: ['ring1','ring2','amulet','offhand','weapon'] },
    fireDmg:      { id: 'explicit.stat_3962278098', label: '% Fire Damage', short: '% Fire', group: 'offense', defaultScale: 2.0, slots: ['ring1','ring2','amulet','offhand','weapon'] },
    lightDmg:     { id: 'explicit.stat_2231156303', label: '% Lightning Damage', short: '% Light', group: 'offense', defaultScale: 2.0, slots: ['ring1','ring2','amulet','offhand','weapon'] },
    chaosDmg:     { id: 'explicit.stat_736967255',  label: '% Chaos Damage', short: '% Chaos', group: 'offense', defaultScale: 2.2, slots: ['ring1','ring2','amulet','offhand','weapon'] },
    spellDmg:     { id: 'explicit.stat_2974417149', label: '% Spell Damage', short: '% Spell', group: 'offense', defaultScale: 1.5, slots: ['amulet','offhand','weapon'] },
    critChance:   { id: 'explicit.stat_587431675',  label: 'Critical Hit Chance', short: 'Crit Chance', group: 'offense', defaultScale: 1.8, slots: ['helmet','gloves','amulet','offhand','weapon'] },
    critMulti:    { id: 'explicit.stat_3556824919', label: 'Critical Damage Bonus', short: 'Crit Multi', group: 'offense', defaultScale: 2.2, slots: ['helmet','gloves','amulet','offhand','weapon'] },
    meleeSkills:  { id: 'explicit.stat_9187492',    label: '+Level of Melee Skills', short: '+Melee', group: 'offense', defaultScale: 40.0, slots: ['gloves','amulet'] },
    str:          { id: 'explicit.stat_4080418644', label: 'Strength', short: 'STR', group: 'attr', defaultScale: 1.0, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    dex:          { id: 'explicit.stat_3261801346', label: 'Dexterity', short: 'DEX', group: 'attr', defaultScale: 1.0, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    int:          { id: 'explicit.stat_328541901',  label: 'Intelligence', short: 'INT', group: 'attr', defaultScale: 1.0, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    allAttr:      { id: 'explicit.stat_1379411836', label: 'All Attributes', short: 'All Attr', group: 'attr', defaultScale: 2.5, slots: ['amulet','ring1','ring2'] },
    mana:         { id: 'explicit.stat_1050105434', label: 'Maximum Mana', short: 'Mana', group: 'utility', defaultScale: 0.6, slots: ['helmet','gloves','boots','belt','amulet','ring1','ring2','offhand'] },
    manaRegen:    { id: 'explicit.stat_789117908',  label: 'Mana Regeneration Rate', short: 'Mana Regen', group: 'utility', defaultScale: 0.9, slots: ['amulet','ring1','ring2','offhand'] },
    lifeRegen:    { id: 'explicit.stat_3325883026', label: 'Life Regeneration / sec', short: 'Life Regen', group: 'defense', defaultScale: 2.5, slots: ['helmet','chest','gloves','boots','belt','amulet','ring1','ring2'] },
    rarity:       { id: 'explicit.stat_3917489142', label: 'Item Rarity Found', short: 'Rarity', group: 'utility', defaultScale: 0.8, slots: ['helmet','gloves','boots','amulet','ring1','ring2'] }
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
    'Flails': 'weapon.flail'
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
    ]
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
