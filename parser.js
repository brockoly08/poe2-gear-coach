// PoE 2 1.0 Gear Upgrade Coach — Client-Side Item & .build File Parser

window.POE2_GEAR_PARSER = (function () {
  const DATA = window.POE2_GEAR_DATA;

  function cleanRollRanges(line) {
    // Converts "+104(100-119) to maximum Life" -> "+104 to maximum Life"
    // Converts "Adds 9(9-10) to 16(15-17) Cold damage" -> "Adds 9 to 16 Cold damage"
    return line
      .replace(/(-?\d+(?:\.\d+)?)\s*\([^)]*\)/g, '$1')
      .replace(/—\s*Unscalable Value/gi, '')
      .trim();
  }

  function detectSlotFromClass(itemClass) {
    const c = (itemClass || '').toLowerCase();
    if (c.includes('helmet')) return 'helmet';
    if (c.includes('body armour')) return 'chest';
    if (c.includes('glove')) return 'gloves';
    if (c.includes('boot')) return 'boots';
    if (c.includes('amulet')) return 'amulet';
    if (c.includes('ring')) return 'ring2';
    if (c.includes('belt')) return 'belt';
    if (c.includes('shield') || c.includes('buckler') || c.includes('quiver') || c.includes('foci') || c.includes('focus')) return 'offhand';
    if (
      c.includes('spear') || c.includes('bow') || c.includes('crossbow') || c.includes('staff') ||
      c.includes('stave') || c.includes('wand') || c.includes('sceptre') || c.includes('mace') ||
      c.includes('sword') || c.includes('axe') || c.includes('dagger') || c.includes('claw') || c.includes('flail')
    ) {
      return 'weapon';
    }
    return null;
  }

  function parseDamageRange(str) {
    // Supports multiple ranges separated by comma (e.g. "Elemental Damage: 118-212 (augmented), 10-20")
    const matches = str.match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/g);
    if (!matches) return { min: 0, max: 0, avg: 0 };
    let minSum = 0, maxSum = 0;
    for (const m of matches) {
      const parts = m.split('-').map(Number);
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        minSum += parts[0];
        maxSum += parts[1];
      }
    }
    return { min: minSum, max: maxSum, avg: (minSum + maxSum) / 2 };
  }

  function parseItem(rawText, forcedSlotId) {
    if (!rawText || !rawText.trim()) return null;
    const text = rawText.replace(/\r\n/g, '\n').trim();
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

    const item = {
      raw: text,
      itemClass: '',
      rarity: 'Rare',
      name: '',
      baseType: '',
      detectedSlot: forcedSlotId || null,
      iLvl: 0,
      reqLevel: 0,
      reqStr: 0,
      reqDex: 0,
      reqInt: 0,
      quality: 0,
      socketsTotal: 0,
      socketsEmpty: 0,
      armour: 0,
      evasion: 0,
      es: 0,
      block: 0,
      physDps: 0,
      eleDps: 0,
      chaosDps: 0,
      totalDps: 0,
      aps: 0,
      critChanceLocal: 0,
      charmSlots: 0,
      prefixCount: 0,
      suffixCount: 0,
      hasAltMetadata: false,
      modLines: [],
      stats: {
        life: 0, esGlobal: 0, esLocal: 0, spirit: 0,
        fireRes: 0, coldRes: 0, lightRes: 0, allEleRes: 0, chaosRes: 0,
        moveSpeed: 0, accuracy: 0, attackSpeed: 0, castSpeed: 0,
        flatCold: 0, flatPhys: 0, flatFire: 0, flatLight: 0,
        coldDmg: 0, fireDmg: 0, lightDmg: 0, chaosDmg: 0, spellDmg: 0,
        critChance: 0, critMulti: 0, meleeSkills: 0, projSkills: 0, spellSkills: 0,
        str: 0, dex: 0, int: 0, allAttr: 0,
        mana: 0, manaRegen: 0, lifeRegen: 0, rarity: 0,
        manaOnKill: 0, lifeOnKill: 0
      },
      specialFlags: {
        doublesAccuracy: false,
        shattersChilled: false,
        ignoresResOnCrit: false,
        tasaliosCharge: false
      }
    };

    // Header parsing
    const headerLines = [];
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      if (l.startsWith('--------')) break;
      if (l.startsWith('Item Class:')) {
        item.itemClass = l.replace('Item Class:', '').trim();
      } else if (l.startsWith('Rarity:')) {
        item.rarity = l.replace('Rarity:', '').trim();
      } else {
        headerLines.push(l);
      }
    }
    if (headerLines.length >= 2) {
      item.name = headerLines[0];
      item.baseType = headerLines[1];
    } else if (headerLines.length === 1) {
      item.name = headerLines[0];
      item.baseType = headerLines[0];
    }

    const autoSlot = detectSlotFromClass(item.itemClass);
    if (!item.detectedSlot && autoSlot) item.detectedSlot = autoSlot;

    let physRange = { avg: 0 };
    let eleRange = { avg: 0 };
    let chaosRange = { avg: 0 };
    let inModifierSection = false;
    let lastMetaType = null;

    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i];
      if (rawLine.startsWith('--------')) {
        continue;
      }

      // Metadata lines from Alt-copied items
      if (rawLine.startsWith('{') && rawLine.endsWith('}')) {
        item.hasAltMetadata = true;
        inModifierSection = true;
        if (/Prefix Modifier/i.test(rawLine)) { item.prefixCount++; lastMetaType = 'prefix'; }
        else if (/Suffix Modifier/i.test(rawLine)) { item.suffixCount++; lastMetaType = 'suffix'; }
        else if (/Implicit Modifier/i.test(rawLine)) { lastMetaType = 'implicit'; }
        else if (/Unique Modifier/i.test(rawLine)) { lastMetaType = 'unique'; }
        else if (/Rune/i.test(rawLine)) { lastMetaType = 'rune'; }
        continue;
      }

      // Properties
      let m;
      if ((m = rawLine.match(/^Item Level:\s*(\d+)/i))) { item.iLvl = Number(m[1]); continue; }
      if ((m = rawLine.match(/^Quality:\s*\+?(\d+)%/i))) { item.quality = Number(m[1]); continue; }
      if ((m = rawLine.match(/^Evasion Rating:\s*(\d+)/i))) { item.evasion = Number(m[1]); continue; }
      if ((m = rawLine.match(/^Armour:\s*(\d+)/i))) { item.armour = Number(m[1]); continue; }
      if ((m = rawLine.match(/^Energy Shield:\s*(\d+)/i))) { item.es = Number(m[1]); continue; }
      if ((m = rawLine.match(/^Block chance:\s*(\d+)%/i))) { item.block = Number(m[1]); continue; }
      if ((m = rawLine.match(/^Attacks per Second:\s*(\d+(?:\.\d+)?)/i))) { item.aps = Number(m[1]); continue; }
      if ((m = rawLine.match(/^Critical Hit Chance:\s*(\d+(?:\.\d+)?)%/i))) { item.critChanceLocal = Number(m[1]); continue; }
      if (/^Physical Damage:/i.test(rawLine)) { physRange = parseDamageRange(rawLine); continue; }
      if (/^Elemental Damage:/i.test(rawLine)) { eleRange = parseDamageRange(rawLine); continue; }
      if (/^Cold Damage:/i.test(rawLine) || /^Fire Damage:/i.test(rawLine) || /^Lightning Damage:/i.test(rawLine)) {
        eleRange.avg += parseDamageRange(rawLine).avg;
        continue;
      }
      if (/^Chaos Damage:/i.test(rawLine)) { chaosRange = parseDamageRange(rawLine); continue; }

      if (/^Sockets:/i.test(rawLine)) {
        const sockPart = rawLine.replace(/^Sockets:/i, '').trim();
        const tokens = sockPart.split(/\s+/).filter(Boolean);
        item.socketsTotal = tokens.length;
        // 'S' is an empty rune socket in PoE 2 clipboard text
        item.socketsEmpty = tokens.filter(t => t.toUpperCase() === 'S').length;
        continue;
      }

      if (/^Requires:/i.test(rawLine)) {
        const lvlM = rawLine.match(/Level\s+(\d+)/i);
        const strM = rawLine.match(/(\d+)\s*(?:\(augmented\)\s*)?Str/i);
        const dexM = rawLine.match(/(\d+)\s*(?:\(augmented\)\s*)?Dex/i);
        const intM = rawLine.match(/(\d+)\s*(?:\(augmented\)\s*)?Int/i);
        if (lvlM) item.reqLevel = Number(lvlM[1]);
        if (strM) item.reqStr = Number(strM[1]);
        if (dexM) item.reqDex = Number(dexM[1]);
        if (intM) item.reqInt = Number(intM[1]);
        continue;
      }

      if (/^Grants Skill:/i.test(rawLine)) {
        if (/Tasalio's Charge/i.test(rawLine)) item.specialFlags.tasaliosCharge = true;
        continue;
      }

      if (/^(Item Class|Rarity|Fractured Item|Corrupted|Mirrored|Unidentified)/i.test(rawLine)) continue;
      if (rawLine === item.name || rawLine === item.baseType) continue;

      const line = cleanRollRanges(rawLine);
      item.modLines.push(line);

      // Parse stat lines
      if (/Accuracy Rating is Doubled/i.test(line)) item.specialFlags.doublesAccuracy = true;
      if (/Chilled.*Shattered as though Frozen/i.test(line)) item.specialFlags.shattersChilled = true;
      if (/Critical Hits ignore enemy Elemental Resistances/i.test(line)) item.specialFlags.ignoresResOnCrit = true;

      if ((m = line.match(/^Has\s+(\d+)\s+Charm Slot/i))) { item.charmSlots = Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)\s+to maximum Life$/i))) { item.stats.life += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)\s+to maximum Energy Shield$/i))) {
        if (item.detectedSlot && ['amulet', 'ring1', 'ring2', 'belt'].includes(item.detectedSlot)) {
          item.stats.esGlobal += Number(m[1]);
        } else {
          item.stats.esLocal += Number(m[1]);
        }
        continue;
      }
      if ((m = line.match(/^([+-]?\d+)\s+to Spirit$/i))) { item.stats.spirit += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)%\s+to all Elemental Resistances$/i))) {
        const v = Number(m[1]);
        item.stats.allEleRes += v;
        item.stats.fireRes += v;
        item.stats.coldRes += v;
        item.stats.lightRes += v;
        continue;
      }
      if ((m = line.match(/^([+-]?\d+)%\s+to Fire Resistance$/i))) { item.stats.fireRes += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)%\s+to Cold Resistance$/i))) { item.stats.coldRes += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)%\s+to Lightning Resistance$/i))) { item.stats.lightRes += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)%\s+to Chaos Resistance$/i))) { item.stats.chaosRes += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Movement Speed$/i))) { item.stats.moveSpeed += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)\s+to Accuracy Rating$/i))) { item.stats.accuracy += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Attack Speed$/i))) { item.stats.attackSpeed += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Cast Speed$/i))) { item.stats.castSpeed += Number(m[1]); continue; }
      if ((m = line.match(/^Adds\s+(\d+)\s+to\s+(\d+)\s+Cold\s+damage\s+to\s+Attacks$/i))) {
        item.stats.flatCold += (Number(m[1]) + Number(m[2])) / 2;
        continue;
      }
      if ((m = line.match(/^Adds\s+(\d+)\s+to\s+(\d+)\s+Physical\s+damage\s+to\s+Attacks$/i))) {
        item.stats.flatPhys += (Number(m[1]) + Number(m[2])) / 2;
        continue;
      }
      if ((m = line.match(/^Adds\s+(\d+)\s+to\s+(\d+)\s+Fire\s+damage\s+to\s+Attacks$/i))) {
        item.stats.flatFire += (Number(m[1]) + Number(m[2])) / 2;
        continue;
      }
      if ((m = line.match(/^Adds\s+(\d+)\s+to\s+(\d+)\s+Lightning\s+damage\s+to\s+Attacks$/i))) {
        item.stats.flatLight += (Number(m[1]) + Number(m[2])) / 2;
        continue;
      }
      if ((m = line.match(/^(\d+)%\s+increased Cold Damage$/i))) { item.stats.coldDmg += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Fire Damage$/i))) { item.stats.fireDmg += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Lightning Damage$/i))) { item.stats.lightDmg += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Chaos Damage$/i))) { item.stats.chaosDmg += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Spell Damage$/i))) { item.stats.spellDmg += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Critical Hit Chance$/i))) { item.stats.critChance += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)%?\s+(?:to|increased)\s+Critical Damage Bonus$/i))) { item.stats.critMulti += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+)\s+to Level of all Melee Skills$/i))) { item.stats.meleeSkills += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+)\s+to Level of all Projectile Skills$/i))) { item.stats.projSkills += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+)\s+to Level of all Spell Skills$/i))) { item.stats.spellSkills += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)\s+to all Attributes$/i))) {
        const v = Number(m[1]);
        item.stats.allAttr += v;
        item.stats.str += v; item.stats.dex += v; item.stats.int += v;
        continue;
      }
      if ((m = line.match(/^([+-]?\d+)\s+to Strength$/i))) { item.stats.str += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)\s+to Dexterity$/i))) { item.stats.dex += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)\s+to Intelligence$/i))) { item.stats.int += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)\s+to maximum Mana$/i))) { item.stats.mana += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Mana Regeneration Rate$/i))) { item.stats.manaRegen += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+(?:\.\d+)?)\s+Life Regeneration per second$/i)) || (m = line.match(/^Regenerate\s+(\d+(?:\.\d+)?)\s+Life per second$/i))) {
        item.stats.lifeRegen += Number(m[1]);
        continue;
      }
      if ((m = line.match(/^(\d+)%\s+increased Rarity of Items found$/i))) { item.stats.rarity += Number(m[1]); continue; }
      if ((m = line.match(/^Gain\s+(\d+)\s+Mana per enemy killed$/i))) { item.stats.manaOnKill += Number(m[1]); continue; }
      if ((m = line.match(/^Gain\s+(\d+)\s+Life per enemy killed$/i))) { item.stats.lifeOnKill += Number(m[1]); continue; }
    }

    // Compute weapon DPS
    if (item.aps > 0) {
      item.physDps = Math.round(physRange.avg * item.aps * 10) / 10;
      item.eleDps = Math.round(eleRange.avg * item.aps * 10) / 10;
      item.chaosDps = Math.round(chaosRange.avg * item.aps * 10) / 10;
      item.totalDps = Math.round((physRange.avg + eleRange.avg + chaosRange.avg) * item.aps * 10) / 10;
    }

    // Open affix estimates for rare items (when Alt-copied)
    if (item.rarity === 'Rare' && item.hasAltMetadata) {
      item.openPrefixes = Math.max(0, 3 - item.prefixCount);
      item.openSuffixes = Math.max(0, 3 - item.suffixCount);
    } else {
      item.openPrefixes = null;
      item.openSuffixes = null;
    }

    // Recognized unique check
    const uKey = (item.name || '').toLowerCase().trim();
    if (item.rarity === 'Unique' && DATA.recognizedUniques[uKey]) {
      item.uniqueInfo = DATA.recognizedUniques[uKey];
    } else {
      item.uniqueInfo = null;
    }

    return item;
  }

  // Parse a PoE 2 .build file (from Build Forge or in-game Build Planner)
  function parseBuildFile(jsonText) {
    try {
      const obj = JSON.parse(jsonText);
      const asc = obj.ascendancy || '';
      const passivesText = JSON.stringify(obj.passives || []).toLowerCase();
      const descText = (obj.name + ' ' + (obj.description || '')).toLowerCase();

      const detectedFlags = {
        lycosidae: descText.includes('lycosidae') || asc === 'Huntress1',
        beastialSkin: passivesText.includes('beastial skin') || passivesText.includes('evasion33'),
        ci: passivesText.includes('chaos inoculation')
      };

      // Match best archetype
      const profiles = window.POE2_GEAR_PROFILES.archetypes;
      let matched = profiles.find(p => p.ascendancyId && p.ascendancyId === asc);
      if (!matched) {
        if (descText.includes('poison')) matched = profiles.find(p => p.id === 'pathfinder_poison_bow');
        else if (descText.includes('riptide') || descText.includes('freeze')) matched = profiles.find(p => p.id === 'amazon_riptide_cold');
        else if (descText.includes('essence drain') || descText.includes('contagion')) matched = profiles.find(p => p.id === 'lich_ed_contagion');
        else matched = profiles.find(p => p.id === 'custom_blank');
      }

      return {
        name: obj.name || 'Imported .build',
        ascendancy: asc,
        profileId: matched.id,
        flags: detectedFlags
      };
    } catch (e) {
      return null;
    }
  }

  return {
    parseItem,
    parseBuildFile,
    detectSlotFromClass
  };
})();
