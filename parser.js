// PoE 2 1.0 Gear Upgrade Coach v1.3 — Client-Side Item, Batch, .build & PoB 2 Code Parser

window.POE2_GEAR_PARSER = (function () {
  const DATA = window.POE2_GEAR_DATA;

  function cleanRollRanges(line) {
    return line
      .replace(/\u00A0/g, ' ') // normalize non-breaking spaces from web copy/paste
      .replace(/^(?:\{[^}]*\})+/g, '') // strip ALL PoB {tags:...}{range:...}{crafted} prefixes
      .replace(/^(?:[PS]\d+(?:\s*\+\s*[PS]\d+)*)\s+/i, '') // strip Trade site P1/S4 tier tags if pasted from web
      .replace(/(-?\d+(?:\.\d+)?%?)\s*\([^)]*\)/g, '$1') // handles both 30(25-30)% and 30%(25-30%)
      .replace(/\s*\((?:rune|implicit|enchant|fractured|desecrated|crafted|augmented|unmet|local)\)\s*/gi, ' ')
      .replace(/—\s*Unscalable Value/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function detectSlotFromClass(itemClass, baseType) {
    const c = ((itemClass || '') + ' ' + (baseType || '')).toLowerCase();
    if (c.includes('helmet') || c.includes('greathelm') || c.includes('cap') || c.includes('hood') || c.includes('circlet') || c.includes('crown') || c.includes('mask') || c.includes('helm') || c.includes('tiara') || c.includes('burgonet')) return 'helmet';
    if (c.includes('body armour') || c.includes('vest') || c.includes('coat') || c.includes('robe') || c.includes('plate') || c.includes('cuirass') || c.includes('garb') || c.includes('jacket') || c.includes('brigandine') || c.includes('raiment') || c.includes('armour') || c.includes('mail') || c.includes('tunic')) return 'chest';
    if (c.includes('glove') || c.includes('bracer') || c.includes('gauntlet') || c.includes('mitt') || c.includes('wrap') || c.includes('cuff')) return 'gloves';
    if (c.includes('boot') || c.includes('sandal') || c.includes('greave') || c.includes('slipper') || c.includes('shoe') || c.includes('sabaton') || c.includes('legging') || c.includes('tread') || c.includes('strider')) return 'boots';
    if (c.includes('amulet')) return 'amulet';
    if (c.includes('ring')) return 'ring1';
    if (c.includes('belt') || c.includes('sash')) return 'belt';
    if (c.includes('shield') || c.includes('buckler') || c.includes('quiver') || c.includes('foci') || c.includes('focus')) return 'offhand';
    if (
      c.includes('spear') || c.includes('bow') || c.includes('crossbow') || c.includes('staff') ||
      c.includes('stave') || c.includes('wand') || c.includes('sceptre') || c.includes('mace') ||
      c.includes('sword') || c.includes('axe') || c.includes('dagger') || c.includes('claw') ||
      c.includes('flail') || c.includes('trap') || c.includes('blade')
    ) {
      return 'weapon';
    }
    return null;
  }

  function parseDamageRange(str) {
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

  function normalizeRarity(val) {
    const v = (val || '').trim().toLowerCase();
    if (v === 'unique') return 'Unique';
    if (v === 'magic') return 'Magic';
    if (v === 'normal') return 'Normal';
    return 'Rare';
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
      socketsFilled: 0,
      socketsEmpty: 0,
      isCorrupted: false,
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
        life: 0, esGlobal: 0, esLocal: 0, esPct: 0, evPct: 0, arPct: 0,
        deflectEv: 0, deflectAr: 0, stunThresh: 0, spirit: 0,
        fireRes: 0, coldRes: 0, lightRes: 0, allEleRes: 0, chaosRes: 0,
        moveSpeed: 0, accuracy: 0, attackSpeed: 0, castSpeed: 0, skillSpeed: 0,
        physDmgPct: 0, eleDmgAttacks: 0,
        flatCold: 0, flatPhys: 0, flatFire: 0, flatLight: 0,
        extraCold: 0, extraFire: 0, extraLight: 0, extraChaos: 0,
        coldDmg: 0, fireDmg: 0, lightDmg: 0, chaosDmg: 0, spellDmg: 0,
        critChance: 0, spellCrit: 0, critMulti: 0, localCrit: 0, localCritMulti: 0,
        freezeBuildup: 0, lifeLeech: 0, manaLeech: 0,
        meleeSkills: 0, projSkills: 0, spellSkills: 0, minionSkills: 0, attackSkills: 0,
        coldSpellSkills: 0, fireSpellSkills: 0, lightSpellSkills: 0, chaosSpellSkills: 0,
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

    // Header parsing (supports both PoE 2 in-game Ctrl+C and PoB 2 XML item blocks)
    const headerLines = [];
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      if (l.startsWith('--------') || /^(Unique ID:|Item Level:|LevelReq:|Implicits:|Quality:|Sockets:|Armour:|Evasion|Energy Shield|Physical Damage|Requires:)/i.test(l)) {
        if (headerLines.length > 0) break;
      }
      if (l.startsWith('Item Class:')) {
        item.itemClass = l.replace('Item Class:', '').trim();
      } else if (l.startsWith('Rarity:')) {
        item.rarity = normalizeRarity(l.replace('Rarity:', '').trim());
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

    const autoSlot = detectSlotFromClass(item.itemClass, item.baseType);
    if (!item.detectedSlot && autoSlot) item.detectedSlot = autoSlot;

    let physRange = { avg: 0 };
    let eleRange = { avg: 0 };
    let chaosRange = { avg: 0 };
    let runeBlocksCount = 0;
    let runeLinesDetected = 0;
    let runeDoubleHint = 0;

    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i];
      if (rawLine.startsWith('--------')) continue;

      // Alt-copied metadata blocks
      if (rawLine.startsWith('{') && rawLine.endsWith('}') && /Modifier|Rune/i.test(rawLine)) {
        item.hasAltMetadata = true;
        if (/Prefix Modifier/i.test(rawLine)) item.prefixCount++;
        else if (/Suffix Modifier/i.test(rawLine)) item.suffixCount++;
        else if (/Rune/i.test(rawLine)) runeBlocksCount++;
        continue;
      }

      // Skip PoB-only metadata headers
      if (/^(Unique ID:|Implicits:|Crafted:|Variant:|Selected Variant:|Prefix:|Suffix:|Radius:|Limited to:|League:|ArmourBasePercentile|EvasionBasePercentile|EnergyShieldBasePercentile)/i.test(rawLine)) {
        continue;
      }

      let m;
      if ((m = rawLine.match(/^Item Level:\s*(\d+)/i))) { item.iLvl = Number(m[1]); continue; }
      if ((m = rawLine.match(/^LevelReq:\s*(\d+)/i))) { item.reqLevel = Number(m[1]); continue; }
      if ((m = rawLine.match(/^Quality:\s*\+?(\d+)%?/i))) { item.quality = Number(m[1]); continue; }
      if ((m = rawLine.match(/^Evasion Rating:\s*(\d+)/i)) || (m = rawLine.match(/^Evasion:\s*(\d+)/i))) { item.evasion = Number(m[1]); continue; }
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
        const tokens = sockPart.split(/[\s-]+/).filter(Boolean);
        item.socketsTotal = tokens.length;
        continue;
      }

      if (/^Corrupted$/i.test(rawLine)) {
        item.isCorrupted = true;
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

      if (/\(rune\)\s*$/i.test(rawLine)) {
        runeLinesDetected++;
        // Two identical runes merge in PoE 2 tooltips (e.g., +24% Fire Res, +28% Greater, +40% Local Def, +50 Life)
        const rvM = rawLine.match(/\+(\d+)/);
        const rv = rvM ? Number(rvM[1]) : 0;
        if ((/Resistance/i.test(rawLine) && rv >= 22) || (/Evasion|Armour|Energy Shield|Physical Damage/i.test(rawLine) && rv >= 35) || (/maximum Life/i.test(rawLine) && rv >= 45)) {
          runeDoubleHint++;
        }
      }

      const line = cleanRollRanges(rawLine);
      if (!line) continue;
      item.modLines.push(line);

      if (/Accuracy Rating is Doubled/i.test(line)) item.specialFlags.doublesAccuracy = true;
      if (/Chilled.*Shattered as though Frozen/i.test(line)) item.specialFlags.shattersChilled = true;
      if (/Critical Hits ignore enemy Elemental Resistances/i.test(line)) item.specialFlags.ignoresResOnCrit = true;

      if ((m = line.match(/^Has\s+(\d+)\s+Charm Slot/i))) { item.charmSlots = Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)\s+to maximum Life\b/i)) && !/per \d+/i.test(line)) { item.stats.life += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)\s+to maximum Energy Shield\b/i)) && !/per \d+/i.test(line)) {
        if (item.detectedSlot && ['amulet', 'ring1', 'ring2', 'belt'].includes(item.detectedSlot)) {
          item.stats.esGlobal += Number(m[1]);
        } else {
          item.stats.esLocal += Number(m[1]);
        }
        continue;
      }
      if ((m = line.match(/^([+-]?\d+)\s+to Spirit\b/i))) { item.stats.spirit += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)%\s+to all Elemental Resistances\b/i))) {
        const v = Number(m[1]);
        item.stats.allEleRes += v;
        item.stats.fireRes += v;
        item.stats.coldRes += v;
        item.stats.lightRes += v;
        continue;
      }
      if ((m = line.match(/^([+-]?\d+)%\s+to Fire Resistance\b/i))) { item.stats.fireRes += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)%\s+to Cold Resistance\b/i))) { item.stats.coldRes += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)%\s+to Lightning Resistance\b/i))) { item.stats.lightRes += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)%\s+to Chaos Resistance\b/i))) { item.stats.chaosRes += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+(?:\.\d+)?)%\s+increased Movement Speed\b/i)) || (m = line.match(/^Movement Speed:\s*\+?(\d+(?:\.\d+)?)%/i))) {
        // Ignore conditional movement speed (e.g., "while on Full Life" / "if you've Killed Recently") only when base MS wasn't matched? Actually skip "if you've" / "when" / "while" conditional lines so boots' real base MS isn't inflated
        if (!/\b(if you|while|when|recently|for \d+ seconds)\b/i.test(line)) {
          item.stats.moveSpeed += Math.round(Number(m[1]));
          continue;
        }
      }
      if ((m = line.match(/^([+-]?\d+)\s+to Accuracy Rating\b/i))) { item.stats.accuracy += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Physical Damage\b/i))) { item.stats.physDmgPct += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Elemental Damage with Attacks\b/i))) { item.stats.eleDmgAttacks += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Attack Speed\b/i))) { item.stats.attackSpeed += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Cast Speed\b/i))) { item.stats.castSpeed += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Skill Speed\b/i))) { item.stats.skillSpeed += Number(m[1]); continue; }
      if ((m = line.match(/^Gain\s+(\d+)%\s+of Damage as Extra Cold Damage\b/i))) { item.stats.extraCold += Number(m[1]); continue; }
      if ((m = line.match(/^Gain\s+(\d+)%\s+of Damage as Extra Fire Damage\b/i))) { item.stats.extraFire += Number(m[1]); continue; }
      if ((m = line.match(/^Gain\s+(\d+)%\s+of Damage as Extra Lightning Damage\b/i))) { item.stats.extraLight += Number(m[1]); continue; }
      if ((m = line.match(/^Gain\s+(\d+)%\s+of Damage as Extra Chaos Damage\b/i))) { item.stats.extraChaos += Number(m[1]); continue; }
      if ((m = line.match(/^Gain Deflection Rating equal to\s+(\d+)%\s+of Evasion Rating\b/i))) { item.stats.deflectEv += Number(m[1]); continue; }
      if ((m = line.match(/^Gain Deflection Rating equal to\s+(\d+)%\s+of Armour\b/i))) { item.stats.deflectAr += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased maximum Energy Shield\b/i))) { item.stats.esPct += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Evasion Rating\b/i))) { item.stats.evPct += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Armour\b/i))) { item.stats.arPct += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)\s+to Stun Threshold\b/i))) { item.stats.stunThresh += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Freeze Buildup\b/i))) { item.stats.freezeBuildup += Number(m[1]); continue; }
      if ((m = line.match(/^Leeche?s?\s+(\d+(?:\.\d+)?)%\s+of Physical(?: Attack)? Damage as Life\b/i))) { item.stats.lifeLeech += Number(m[1]); continue; }
      if ((m = line.match(/^Leeche?s?\s+(\d+(?:\.\d+)?)%\s+of Physical(?: Attack)? Damage as Mana\b/i))) { item.stats.manaLeech += Number(m[1]); continue; }
      if ((m = line.match(/^Adds\s+(\d+)\s+to\s+(\d+)\s+Cold\s+damage\s+to\s+Attacks\b/i))) {
        item.stats.flatCold += (Number(m[1]) + Number(m[2])) / 2;
        continue;
      }
      if ((m = line.match(/^Adds\s+(\d+)\s+to\s+(\d+)\s+Physical\s+damage\s+to\s+Attacks\b/i))) {
        item.stats.flatPhys += (Number(m[1]) + Number(m[2])) / 2;
        continue;
      }
      if ((m = line.match(/^Adds\s+(\d+)\s+to\s+(\d+)\s+Fire\s+damage\s+to\s+Attacks\b/i))) {
        item.stats.flatFire += (Number(m[1]) + Number(m[2])) / 2;
        continue;
      }
      if ((m = line.match(/^Adds\s+(\d+)\s+to\s+(\d+)\s+Lightning\s+damage\s+to\s+Attacks\b/i))) {
        item.stats.flatLight += (Number(m[1]) + Number(m[2])) / 2;
        continue;
      }
      if ((m = line.match(/^(\d+)%\s+increased Cold Damage\b/i))) { item.stats.coldDmg += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Fire Damage\b/i))) { item.stats.fireDmg += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Lightning Damage\b/i))) { item.stats.lightDmg += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Chaos Damage\b/i))) { item.stats.chaosDmg += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Spell Damage\b/i))) { item.stats.spellDmg += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Critical Hit Chance for Spells\b/i))) { item.stats.spellCrit += Number(m[1]); continue; }
      if ((m = line.match(/^(\d+)%\s+increased Critical Hit Chance\b/i))) { item.stats.critChance += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+(?:\.\d+)?)%\s+to Critical Hit Chance\b/i))) { item.stats.localCrit += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+)%\s+to Critical Damage Bonus\b/i))) { item.stats.localCritMulti += Number(m[1]); continue; }
      if ((m = line.match(/^([+-]?\d+)%?\s+(?:to|increased)\s+Critical Damage Bonus\b/i))) { item.stats.critMulti += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+)\s+to Level of all Melee Skills\b/i))) { item.stats.meleeSkills += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+)\s+to Level of all Projectile Skills\b/i))) { item.stats.projSkills += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+)\s+to Level of all Spell Skills\b/i))) { item.stats.spellSkills += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+)\s+to Level of all Minion Skills\b/i))) { item.stats.minionSkills += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+)\s+to Level of all Attack Skills\b/i))) { item.stats.attackSkills += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+)\s+to Level of all Cold Spell Skills\b/i))) { item.stats.coldSpellSkills += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+)\s+to Level of all Fire Spell Skills\b/i))) { item.stats.fireSpellSkills += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+)\s+to Level of all Lightning Spell Skills\b/i))) { item.stats.lightSpellSkills += Number(m[1]); continue; }
      if ((m = line.match(/^\+(\d+)\s+to Level of all Chaos Spell Skills\b/i))) { item.stats.chaosSpellSkills += Number(m[1]); continue; }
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

    // Compute filled vs empty Rune sockets accurately
    const inferredFilled = Math.max(runeBlocksCount, runeLinesDetected + runeDoubleHint);
    item.socketsFilled = Math.min(item.socketsTotal, inferredFilled);
    item.socketsEmpty = Math.max(0, item.socketsTotal - item.socketsFilled);

    if (item.aps > 0) {
      item.physDps = Math.round(physRange.avg * item.aps * 10) / 10;
      item.eleDps = Math.round(eleRange.avg * item.aps * 10) / 10;
      item.chaosDps = Math.round(chaosRange.avg * item.aps * 10) / 10;
      item.totalDps = Math.round((physRange.avg + eleRange.avg + chaosRange.avg) * item.aps * 10) / 10;
    }

    if (item.rarity === 'Rare' && item.hasAltMetadata) {
      item.openPrefixes = Math.max(0, 3 - item.prefixCount);
      item.openSuffixes = Math.max(0, 3 - item.suffixCount);
    } else {
      item.openPrefixes = null;
      item.openSuffixes = null;
    }

    const uKey = (item.name || '').toLowerCase().trim();
    if (item.rarity === 'Unique' && DATA.recognizedUniques[uKey]) {
      item.uniqueInfo = DATA.recognizedUniques[uKey];
    } else {
      item.uniqueInfo = null;
    }

    return item;
  }

  // Batch-parse 1 or many PoE 2 items pasted together (split on "Item Class:")
  function parseBatchItems(rawText, forcedSlotId) {
    if (!rawText || !rawText.trim()) return [];
    const normalized = rawText.replace(/\r\n/g, '\n').trim();
    const parts = normalized.split(/(?=^Item Class:)/m).map(p => p.trim()).filter(Boolean);
    if (parts.length <= 1) {
      const single = parseItem(normalized, forcedSlotId);
      return single ? [single] : [];
    }
    const results = [];
    for (const part of parts) {
      const parsed = parseItem(part, null);
      if (parsed && parsed.name) results.push(parsed);
    }
    return results;
  }

  // Parse a PoE 2 .build file (from Build Forge or in-game Build Planner)
  function parseBuildFile(jsonText) {
    try {
      const obj = JSON.parse(jsonText);
      const asc = obj.ascendancy || '';
      const passivesText = JSON.stringify(obj.passives || []).toLowerCase();
      const descText = ((obj.name || '') + ' ' + (obj.description || '')).toLowerCase();

      const detectedFlags = {
        lycosidae: descText.includes('lycosidae') || asc === 'Huntress1',
        beastialSkin: passivesText.includes('beastial skin') || passivesText.includes('evasion33'),
        ci: passivesText.includes('chaos inoculation')
      };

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

  // 100% Client-Side Path of Building 2 Export Code Importer (uses native DecompressionStream)
  async function parsePoBCode(rawCode) {
    const clean = (rawCode || '').trim().replace(/\s+/g, '');
    if (!clean || clean.length < 30) throw new Error('Code looks too short to be a PoB export string.');
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Your browser does not support native DecompressionStream for PoB import.');
    }

    // URL-safe base64 -> standard base64
    let b64 = clean.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4 !== 0) b64 += '=';
    const binStr = atob(b64);
    const bytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);

    const ds = new DecompressionStream('deflate');
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const xmlText = await new Response(ds.readable).text();

    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    const buildEl = doc.querySelector('Build');
    if (!buildEl) throw new Error('Could not find <Build> XML inside PoB code.');

    const level = Math.max(1, Math.min(100, Number(buildEl.getAttribute('level')) || 65));
    const ascendName = (buildEl.getAttribute('ascendClassName') || '').toLowerCase();
    const className = (buildEl.getAttribute('className') || '').toLowerCase();

    // Map PoB item IDs -> raw text
    const itemMap = {};
    doc.querySelectorAll('Items > Item').forEach(el => {
      const id = el.getAttribute('id');
      if (id) itemMap[id] = el.textContent || '';
    });

    // Find active ItemSet (or direct Slot children)
    const itemsEl = doc.querySelector('Items');
    const activeSetId = itemsEl ? itemsEl.getAttribute('activeItemSet') : null;
    let slotEls = [];
    if (activeSetId) {
      const setEl = doc.querySelector(`Items > ItemSet[id="${activeSetId}"]`);
      if (setEl) slotEls = Array.from(setEl.querySelectorAll('Slot'));
    }
    if (slotEls.length === 0) {
      slotEls = Array.from(doc.querySelectorAll('Items > Slot'));
    }

    const slotMap = {
      'Weapon 1': 'weapon',
      'Weapon 2': 'offhand',
      'Helmet': 'helmet',
      'Body Armour': 'chest',
      'Gloves': 'gloves',
      'Boots': 'boots',
      'Amulet': 'amulet',
      'Ring 1': 'ring1',
      'Ring 2': 'ring2',
      'Belt': 'belt'
    };

    const parsedItems = {};
    for (const sEl of slotEls) {
      const sName = sEl.getAttribute('name');
      const itemId = sEl.getAttribute('itemId');
      const targetSlot = slotMap[sName];
      if (targetSlot && itemId && itemId !== '0' && itemMap[itemId]) {
        const parsed = parseItem(itemMap[itemId], targetSlot);
        if (parsed) parsedItems[targetSlot] = parsed;
      }
    }

    // Match best archetype from ascendancy / class name
    const profiles = window.POE2_GEAR_PROFILES.archetypes;
    let matched = profiles.find(p => ascendName && p.name.toLowerCase().includes(ascendName))
      || profiles.find(p => className && p.classLabel.toLowerCase().includes(className))
      || profiles.find(p => p.id === 'custom_blank');

    // Also inspect PlayerStat tags if PoB exported calculated life/resists
    const playerStats = {};
    doc.querySelectorAll('Build > PlayerStat').forEach(ps => {
      playerStats[ps.getAttribute('stat')] = Number(ps.getAttribute('value'));
    });

    return {
      level,
      ascendName: buildEl.getAttribute('ascendClassName') || buildEl.getAttribute('className') || 'Imported PoB',
      profileId: matched.id,
      items: parsedItems,
      playerStats
    };
  }

  return {
    parseItem,
    parseBatchItems,
    parseBuildFile,
    parsePoBCode,
    detectSlotFromClass
  };
})();
