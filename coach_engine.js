// PoE 2 1.0 Gear Upgrade Coach — Bottleneck Scorer, Total Budget Allocator, Rune Solver & 1-Click Trade URL Builder

window.POE2_GEAR_COACH = (function () {
  const DATA = window.POE2_GEAR_DATA;
  const PROFILES = window.POE2_GEAR_PROFILES;

  function getStage(stageId) {
    return DATA.stages.find(s => s.id === stageId) || DATA.stages[3];
  }

  function getProfile(profileId) {
    return PROFILES.archetypes.find(p => p.id === profileId) || PROFILES.archetypes[0];
  }

  function expectedWeaponDpsForLevel(level, weaponCat) {
    // Realistic campaign -> early maps -> endgame 1H/2H total DPS targets
    const isTwoHand = ['weapon.bow', 'weapon.crossbow', 'weapon.warstaff', 'weapon.twomace', 'weapon.twosword', 'weapon.twoaxe'].includes(weaponCat);
    const mult = isTwoHand ? 1.35 : 1.0;
    if (level <= 15) return Math.round(35 * mult);
    if (level <= 28) return Math.round(75 * mult);
    if (level <= 40) return Math.round(135 * mult);
    if (level <= 50) return Math.round(185 * mult);
    if (level <= 64) return Math.round(255 * mult);
    if (level <= 78) return Math.round(360 * mult);
    return Math.round(480 * mult);
  }

  function getWeaponMeta(wepId) {
    return DATA.weaponOptions.find(w => w.id === wepId) || DATA.weaponOptions[0];
  }

  function getDamageStyle(styleId) {
    return DATA.damageStyleOptions.find(d => d.id === styleId) || DATA.damageStyleOptions[0];
  }

  // Synthesize smart default weights whenever user picks Class / Ascendancy / Weapon / Defense / Damage Style
  function buildCustomWeights(defenseType, damageStyleId, flags, weaponCategory) {
    const dmg = getDamageStyle(damageStyleId);
    const wep = weaponCategory ? getWeaponMeta(weaponCategory) : null;
    const f = flags || {};
    const w = {
      life: f.ci ? 0.1 : (defenseType === 'es' ? 1.0 : 1.5),
      fireRes: 2.2, coldRes: 2.2, lightRes: 2.2, allEleRes: 6.0, chaosRes: 2.3,
      moveSpeed: 3.0, spirit: 2.4
    };
    if (['es', 'ev_es', 'ar_es'].includes(defenseType) || f.ci) {
      w.esLocal = f.ci ? 2.2 : 1.6;
      w.esGlobal = f.ci ? 2.4 : 1.6;
      w.esPct = f.ci ? 2.2 : 1.4;
      if (f.ci) w.chaosRes = 0;
    }
    if (['evasion', 'ar_ev', 'ev_es'].includes(defenseType)) {
      w.deflectEv = 2.8;
    }
    if (['armour', 'ar_ev', 'ar_es'].includes(defenseType)) {
      w.deflectAr = 2.4;
    }
    Object.assign(w, dmg.weights || {});
    // Apply weapon-type smart weight shifts (e.g. Bow/Xbow -> +Projectile, Dagger/Claw -> Crit, Mace/Axe -> % Phys + Leech, Trap -> Skill Speed)
    if (wep && wep.weightAdjust) {
      for (const [k, val] of Object.entries(wep.weightAdjust)) {
        if (val === 0) delete w[k];
        else w[k] = val;
      }
    }
    if (f.lycosidae) w.accuracy = Math.max(w.accuracy || 0, 0.38);
    return w;
  }

  function stageIdForLevel(level) {
    const lvl = Number(level) || 1;
    if (lvl <= 15) return 'act1';
    if (lvl <= 30) return 'act2';
    if (lvl <= 41) return 'act3';
    if (lvl <= 52) return 'act4';
    if (lvl <= 60) return 'act5';
    if (lvl <= 64) return 'act6';
    if (lvl <= 78) return 'maps_early';
    return 'maps_endgame';
  }

  function getCurrentArmorDefense(it, defenseType) {
    if (!it) return 0;
    if (defenseType === 'armour') return it.armour || 0;
    if (defenseType === 'es') return it.es || 0;
    if (defenseType === 'evasion') return it.evasion || 0;
    if (defenseType === 'ar_ev') return (it.armour || 0) + (it.evasion || 0);
    if (defenseType === 'ev_es') return (it.evasion || 0) + (it.es || 0) * 2;
    if (defenseType === 'ar_es') return (it.armour || 0) + (it.es || 0) * 2;
    // 'any' / 'life': accept whichever defense is highest
    return Math.max(it.armour || 0, it.evasion || 0, (it.es || 0) * 2);
  }

  function expectedDefenseForSlot(slotId, level, defenseType) {
    if (!['helmet', 'chest', 'gloves', 'boots'].includes(slotId)) return 0;
    const baseByLvl = level <= 25 ? 85 : level <= 38 ? 130 : level <= 50 ? 185 : level <= 64 ? 260 : 380;
    const slotMult = slotId === 'chest' ? 2.4 : slotId === 'helmet' ? 0.95 : 0.72;
    const typeMult = defenseType === 'es' ? 0.42 : (defenseType === 'ev_es' || defenseType === 'ar_es') ? 0.80 : 1.0;
    return Math.round(baseByLvl * slotMult * typeMult);
  }

  // Computes effective character totals combining baseline sheet + any live deltas if user keeps baseline synced
  function computeEffectiveStats(state) {
    const stage = getStage(state.stageId);
    const sheet = state.sheet;
    const items = state.items;

    // Also compute total stats coming from currently pasted items (useful for checking max reqs & open sockets)
    let maxReqStr = 0, maxReqDex = 0, maxReqInt = 0;
    let totalGearAccuracy = 0;
    let totalArmorEmptySockets = 0;
    let totalArmorPotentialSockets = 0;
    let hasLycosidae = !!state.flags.lycosidae;

    for (const slot of DATA.slots) {
      const it = items[slot.id];
      if (!it) continue;
      if (it.reqStr > maxReqStr) maxReqStr = it.reqStr;
      if (it.reqDex > maxReqDex) maxReqDex = it.reqDex;
      if (it.reqInt > maxReqInt) maxReqInt = it.reqInt;
      totalGearAccuracy += (it.stats.accuracy || 0);
      if (it.specialFlags && it.specialFlags.doublesAccuracy) hasLycosidae = true;

      if (slot.isArmor && slot.maxSockets > 0) {
        const openNow = it.socketsEmpty || 0;
        const canAdd = it.isCorrupted ? 0 : Math.max(0, slot.maxSockets - (it.socketsTotal || 0));
        totalArmorEmptySockets += openNow;
        totalArmorPotentialSockets += (openNow + canAdd);
      }
    }

    const overcap = Math.max(0, Math.min(45, Number(state.overcapEleRes) || 0));
    const targetRes = stage.targetRes + overcap;
    const targetChaos = (Number(state.targetChaosRes) > 0) ? Number(state.targetChaosRes) : (state.level >= 65 ? 40 : 15);
    const gaps = {
      fireRes: Math.max(0, targetRes - sheet.fireRes),
      coldRes: Math.max(0, targetRes - sheet.coldRes),
      lightRes: Math.max(0, targetRes - sheet.lightRes),
      chaosRes: state.flags.ci ? 0 : Math.max(0, targetChaos - sheet.chaosRes),
      life: state.flags.ci ? 0 : Math.max(0, stage.targetLife - sheet.life),
      es: (['es', 'ev_es', 'ar_es'].includes(state.defenseType) || state.flags.ci)
        ? Math.max(0, stage.targetEs - sheet.es)
        : 0,
      spirit: Math.max(0, state.targetSpirit - sheet.spirit),
      moveSpeed: Math.max(0, stage.targetMs - ((items.boots && items.boots.stats.moveSpeed) || 0)),
      str: Math.max(0, maxReqStr - sheet.str),
      dex: Math.max(0, maxReqDex - sheet.dex),
      int: Math.max(0, maxReqInt - sheet.int)
    };

    return {
      stage,
      targetRes,
      targetChaos,
      gaps,
      maxReqStr,
      maxReqDex,
      maxReqInt,
      totalGearAccuracy,
      effectiveGearAccuracy: hasLycosidae ? totalGearAccuracy * 2 : totalGearAccuracy,
      hasLycosidae,
      totalArmorEmptySockets,
      totalArmorPotentialSockets
    };
  }

  // Free 0-Exalt Rune & Artificer Solver
  function solveFreeRunes(state, eff) {
    const items = state.items;
    const plan = {
      totalSocketsAvailable: 0,
      artificersNeeded: 0,
      armorAssignments: [],
      weaponAdvice: null,
      projectedRes: {
        fireRes: state.sheet.fireRes,
        coldRes: state.sheet.coldRes,
        lightRes: state.sheet.lightRes
      }
    };

    const socketSlots = [];
    for (const slot of DATA.slots) {
      if (!slot.isArmor || slot.maxSockets <= 0) continue;
      const it = items[slot.id];
      if (!it) continue;
      const openNow = it.socketsEmpty || 0;
      const canAdd = it.isCorrupted ? 0 : Math.max(0, slot.maxSockets - (it.socketsTotal || 0));
      const usable = openNow + canAdd;
      if (usable > 0) {
        socketSlots.push({
          slotId: slot.id,
          slotShort: slot.short,
          itemName: it.name || slot.short,
          openNow,
          canAdd,
          usable
        });
        plan.totalSocketsAvailable += usable;
        plan.artificersNeeded += canAdd;
      }
    }

    // Greedily assign Runes (or Endgame Greater Runes + Soul Cores when Lv 65+ or Endgame Runes enabled)
    const isEndgameRunes = !!state.endgameRunes || state.level >= 65;
    const eleStep = isEndgameRunes ? 14 : 12;
    let remFire = Math.max(0, eff.targetRes - state.sheet.fireRes);
    let remCold = Math.max(0, eff.targetRes - state.sheet.coldRes);
    let remLight = Math.max(0, eff.targetRes - state.sheet.lightRes);
    let remChaos = state.flags.ci ? 0 : Math.max(0, eff.targetChaos - state.sheet.chaosRes);

    const counts = { desert: 0, glacial: 0, storm: 0, allResCore: 0, chaosCore: 0, lifeCore: 0, body: 0, iron: 0 };

    for (let s = 0; s < plan.totalSocketsAvailable; s++) {
      const missingEleCount = (remFire > 0 ? 1 : 0) + (remCold > 0 ? 1 : 0) + (remLight > 0 ? 1 : 0);
      if (isEndgameRunes && missingEleCount === 3 && Math.min(remFire, remCold, remLight) >= 7) {
        counts.allResCore++;
        remFire = Math.max(0, remFire - 7);
        remCold = Math.max(0, remCold - 7);
        remLight = Math.max(0, remLight - 7);
        plan.projectedRes.fireRes = Math.min(eff.targetRes, plan.projectedRes.fireRes + 7);
        plan.projectedRes.coldRes = Math.min(eff.targetRes, plan.projectedRes.coldRes + 7);
        plan.projectedRes.lightRes = Math.min(eff.targetRes, plan.projectedRes.lightRes + 7);
      } else if (remFire >= remCold && remFire >= remLight && remFire > 0) {
        counts.desert++;
        remFire = Math.max(0, remFire - eleStep);
        plan.projectedRes.fireRes = Math.min(eff.targetRes, plan.projectedRes.fireRes + eleStep);
      } else if (remCold >= remFire && remCold >= remLight && remCold > 0) {
        counts.glacial++;
        remCold = Math.max(0, remCold - eleStep);
        plan.projectedRes.coldRes = Math.min(eff.targetRes, plan.projectedRes.coldRes + eleStep);
      } else if (remLight > 0) {
        counts.storm++;
        remLight = Math.max(0, remLight - eleStep);
        plan.projectedRes.lightRes = Math.min(eff.targetRes, plan.projectedRes.lightRes + eleStep);
      } else if (isEndgameRunes && remChaos > 0) {
        counts.chaosCore++;
        remChaos = Math.max(0, remChaos - 7);
      } else if (!state.flags.ci && eff.gaps.life > 0) {
        if (isEndgameRunes) counts.lifeCore++;
        else counts.body++;
      } else {
        counts.iron++;
      }
    }

    const rPrefix = isEndgameRunes ? 'Greater ' : '';
    if (counts.allResCore > 0) plan.armorAssignments.push({ count: counts.allResCore, rune: 'Soul Core of Puhuarte / All-Res', gain: `+${counts.allResCore * 7}% All Ele Res` });
    if (counts.desert > 0) plan.armorAssignments.push({ count: counts.desert, rune: `${rPrefix}Desert Rune`, gain: `+${counts.desert * eleStep}% Fire Res` });
    if (counts.glacial > 0) plan.armorAssignments.push({ count: counts.glacial, rune: `${rPrefix}Glacial Rune`, gain: `+${counts.glacial * eleStep}% Cold Res` });
    if (counts.storm > 0) plan.armorAssignments.push({ count: counts.storm, rune: `${rPrefix}Storm Rune`, gain: `+${counts.storm * eleStep}% Lightning Res` });
    if (counts.chaosCore > 0) plan.armorAssignments.push({ count: counts.chaosCore, rune: 'Soul Core of Tacati', gain: `+${counts.chaosCore * 7}% Chaos Res` });
    if (counts.lifeCore > 0) plan.armorAssignments.push({ count: counts.lifeCore, rune: 'Soul Core of Jiquani', gain: `+${counts.lifeCore * 2}% Maximum Life` });
    if (counts.body > 0) plan.armorAssignments.push({ count: counts.body, rune: 'Body Rune', gain: `+${counts.body * 25} Maximum Life` });
    if (counts.iron > 0) plan.armorAssignments.push({ count: counts.iron, rune: `${rPrefix}Iron Rune`, gain: `+${counts.iron * (isEndgameRunes ? 25 : 20)}% Local Armour/Evasion/ES` });

    // Weapon socket advice
    const wep = items.weapon;
    if (wep && wep.aps > 0) {
      const openW = wep.socketsEmpty || 0;
      const canAddW = wep.isCorrupted ? 0 : Math.max(0, 2 - (wep.socketsTotal || 0));
      const usableW = openW + canAddW;
      if (usableW > 0) {
        const isPhys = wep.physDps >= wep.eleDps;
        const isEleBuild = ['cold_attack', 'fire_attack', 'light_attack'].includes(state.damageStyle);
        const runeChoice = isEndgameRunes && isEleBuild
          ? 'Soul Core of Citaqualotl (+30% Ele Dmg w/ Attacks) or Greater Iron Runes'
          : (state.weights.flatCold || 0) >= 3 && wep.physDps < 180
            ? 'Greater Glacial Runes (or Iron Runes)'
            : isPhys ? `${rPrefix}Iron Runes (+${isEndgameRunes ? 25 : 20}% Phys each)` : 'Greater Glacial / Storm / Desert Runes';
        plan.weaponAdvice = {
          sockets: usableW,
          artificers: canAddW,
          text: `Socket ${usableW}x ${runeChoice} into ${wep.name || 'Weapon'}${canAddW > 0 ? ` (needs ${canAddW} Artificer's)` : ''} for an instant DPS jump!`
        };
      }
    }

    plan.isEndgameRunes = isEndgameRunes;
    plan.socketSlots = socketSlots;
    return plan;
  }

  // Evaluate Bottleneck Severity (0-100) for a single slot
  function evaluateSlot(slot, state, eff) {
    const it = state.items[slot.id];
    const pinned = !!(state.pinnedSlots && state.pinnedSlots[slot.id]);
    const reasons = [];
    let severity = 0;
    let status = 'UPGRADE'; // KEEP | OPTIONAL | UPGRADE | PRIORITY

    if (slot.id === 'offhand' && state.offhandCategory === 'none') {
      return {
        slotId: slot.id,
        severity: 0,
        status: 'KEEP',
        reasons: ['Using a Two-Handed Weapon (no Off-Hand slot needed — 0 budget allocated).'],
        modComboMultiplier: 1.0
      };
    }

    if (pinned) {
      return {
        slotId: slot.id,
        severity: 0,
        status: 'KEEP',
        reasons: ['Locked as KEEP by you (0 budget allocated).'],
        modComboMultiplier: 1.0
      };
    }

    if (!it) {
      // Empty slot in paper doll — moderate placeholder unless user hasn't pasted it yet
      return {
        slotId: slot.id,
        severity: 25,
        status: 'EMPTY',
        reasons: ['Paste your equipped item (Ctrl+C -> Ctrl+V) to diagnose this slot, or click Trade to shop directly.'],
        modComboMultiplier: 1.0
      };
    }

    // Check recognized build uniques
    if (it.uniqueInfo) {
      if (state.level <= it.uniqueInfo.keepUntil) {
        return {
          slotId: slot.id,
          severity: 8,
          status: 'KEEP',
          reasons: [it.uniqueInfo.reason],
          modComboMultiplier: 1.0
        };
      } else {
        severity += 45;
        reasons.push(it.uniqueInfo.reason);
      }
    }

    const levelGap = it.reqLevel > 0 ? Math.max(0, state.level - it.reqLevel) : Math.max(0, state.level - Math.min(state.level, it.iLvl));
    const totalRes = (it.stats.fireRes || 0) + (it.stats.coldRes || 0) + (it.stats.lightRes || 0);
    let modComboMultiplier = 1.0;

    if (slot.id === 'weapon') {
      const wepCat = state.weaponCategory || DATA.weaponTradeCategories[it.itemClass] || 'weapon.onesword';
      const wepMeta = getWeaponMeta(wepCat);
      const dmgMeta = getDamageStyle(state.damageStyle);
      const sortMode = wepMeta.isCaster ? 'weighted' : (dmgMeta.sort === 'pdps' ? 'pdps' : wepMeta.sort);
      if (sortMode === 'dps' || sortMode === 'pdps') {
        const expected = expectedWeaponDpsForLevel(state.level, wepCat);
        const cur = sortMode === 'pdps' ? (it.physDps || it.totalDps) : it.totalDps;
        const ratio = expected > 0 ? cur / expected : 1;
        if (ratio < 0.6) {
          severity += 75;
          reasons.push(`Weapon DPS (${cur}) is far below Lv ${state.level} target (~${expected}+ DPS). Huge priority!`);
        } else if (ratio < 0.85) {
          severity += 45;
          reasons.push(`Weapon DPS (${cur}) is lagging behind Lv ${state.level} target (~${expected}+ DPS).`);
        } else {
          severity += 12;
          reasons.push(`Weapon DPS (${cur}) is solid for Lv ${state.level}.`);
        }
        if (levelGap >= 10) {
          severity += 18;
          reasons.push(`Weapon is ${levelGap} levels behind your character.`);
        }
      } else {
        const casterScore = (it.stats.spellDmg || 0) * 0.6 + (it.stats.castSpeed || 0) * 2 + (it.stats.spellSkills || 0) * 35 + (it.stats.spirit || 0);
        if (casterScore < 45) {
          severity += 60;
          reasons.push('Low Spell Damage / +Spell Skills / Cast Speed on weapon.');
        } else {
          severity += 18;
          reasons.push('Decent caster weapon stats for your level.');
        }
      }
    } else if (slot.id === 'offhand') {
      const defVal = (it.evasion || 0) + (it.armour || 0) + (it.es || 0);
      if (it.itemClass === 'Quivers') {
        const qScore = (it.stats.flatPhys || 0) * 3 + (it.stats.flatCold || 0) * 3 + (it.stats.attackSpeed || 0) * 3 + (it.stats.projSkills || 0) * 35;
        if (qScore < 40) { severity += 55; reasons.push('Low offensive rolls on Quiver.'); }
        else { severity += 18; reasons.push('Solid Quiver rolls.'); }
      } else {
        if (defVal < 120 && totalRes < 20 && (it.stats.life || 0) < 40) {
          severity += 50;
          reasons.push('Low defense, Life, and Resistances on Off-Hand.');
        } else {
          severity += 15;
          reasons.push('Off-Hand stats are serviceable.');
        }
      }
    } else {
      // Armor & Jewelry scoring
      if (it.stats.allEleRes < 0) {
        severity += 40;
        reasons.push(`Negative resistances (${it.stats.allEleRes}% All Ele Res) actively hurting survivability!`);
      }

      if (slot.id === 'boots') {
        const ms = it.stats.moveSpeed || 0;
        if (ms < eff.stage.targetMs) {
          severity += (eff.stage.targetMs - ms) * 3.5;
          reasons.push(`Only ${ms}% Movement Speed (target ${eff.stage.targetMs}%+ for ${eff.stage.label}).`);
        }
        if (eff.stage.targetMs >= 25) modComboMultiplier += 0.25;
      }

      if (slot.id === 'chest') {
        if (eff.gaps.spirit > 0 && (it.stats.spirit || 0) < eff.gaps.spirit) {
          severity += 22;
          modComboMultiplier += 0.30;
          reasons.push(`Need +${eff.gaps.spirit} Spirit for your Spirit buffs (Chest can roll +30-50 Spirit!).`);
        }
        const expDef = expectedDefenseForSlot('chest', state.level, state.defenseType);
        const curDef = getCurrentArmorDefense(it, state.defenseType);
        if (state.defenseType !== 'any' && curDef < expDef * 0.72) {
          severity += 28;
          reasons.push(`Chest base defense (${curDef}) is low for Lv ${state.level} (target ${expDef}+${state.flags.beastialSkin ? ' — doubled by Beastial Skin!' : ''}).`);
        }
      }

      if (slot.id === 'amulet' && eff.gaps.spirit > 0 && (it.stats.spirit || 0) < eff.gaps.spirit) {
        severity += 16;
        modComboMultiplier += 0.20;
        reasons.push(`Amulet has 0 Spirit (can roll +30-50 Spirit to unlock extra Spirit buffs).`);
      }

      // Life / ES check
      if (!state.flags.ci) {
        const life = it.stats.life || 0;
        if (life === 0 && eff.gaps.life > 0) {
          severity += 26;
          reasons.push('0 Maximum Life while your Life pool is below target.');
        } else if (life < 45 && eff.gaps.life > 120) {
          severity += 16;
          reasons.push(`Low Life (+${life}) while Life is below target.`);
        }
      } else {
        const esVal = (it.es || 0) + (it.stats.esGlobal || 0);
        if (esVal < 40 && eff.gaps.es > 0) {
          severity += 30;
          reasons.push('Low Energy Shield for a CI / ES build.');
        }
      }

      // Resistance check
      const totalGapRes = eff.gaps.fireRes + eff.gaps.coldRes + eff.gaps.lightRes;
      if (totalRes <= 10 && totalGapRes >= 25) {
        severity += 24;
        reasons.push(`Almost no Elemental Resistances (+${totalRes}% total) while resists aren't capped.`);
      } else if (totalRes >= 40) {
        severity = Math.max(0, severity - 12);
        reasons.push(`Strong Resistances (+${totalRes}% total).`);
      }

      // Offense value on Gloves / Rings / Amulet
      if (['gloves', 'ring1', 'ring2', 'amulet'].includes(slot.id)) {
        const offScore =
          (it.stats.flatCold || 0) * (state.weights.flatCold || 0) +
          (it.stats.flatPhys || 0) * (state.weights.flatPhys || 0) +
          (it.stats.flatFire || 0) * (state.weights.flatFire || 0) +
          (it.stats.flatLight || 0) * (state.weights.flatLight || 0) +
          (it.stats.attackSpeed || 0) * (state.weights.attackSpeed || 0) +
          (it.stats.castSpeed || 0) * (state.weights.castSpeed || 0) +
          (it.stats.accuracy || 0) * (state.weights.accuracy || 0) +
          (it.stats.meleeSkills || 0) * (state.weights.meleeSkills || 0) +
          (it.stats.spellDmg || 0) * (state.weights.spellDmg || 0);

        if (offScore < 35) {
          severity += 18;
          reasons.push('Weak offensive stats for your build profile.');
        } else if (offScore >= 80) {
          severity = Math.max(0, severity - 18);
          reasons.push('Strong offensive rolls for your build.');
        }
      }

      // Armor base defense check (non-chest)
      if (['helmet', 'gloves', 'boots'].includes(slot.id) && state.defenseType !== 'any') {
        const expDef = expectedDefenseForSlot(slot.id, state.level, state.defenseType);
        const curDef = getCurrentArmorDefense(it, state.defenseType);
        if (curDef < expDef * 0.45) {
          severity += 14;
          reasons.push(`Very low base defense (${curDef}) for Lv ${state.level}.`);
        }
      }

      if (levelGap >= 14 && severity >= 25) {
        severity += 10;
        reasons.push(`Item is ${levelGap} levels behind your character.`);
      }
    }

    severity = Math.max(0, Math.min(100, Math.round(severity)));
    if (severity >= 65) status = 'PRIORITY';
    else if (severity >= 35) status = 'UPGRADE';
    else if (severity >= 20) status = 'OPTIONAL';
    else status = 'KEEP';

    if (reasons.length === 0) reasons.push('Solid piece for your current level—safe to keep until your next major breakpoint.');

    return {
      slotId: slot.id,
      severity,
      status,
      reasons,
      modComboMultiplier
    };
  }

  // Dynamic Total Budget Allocator & Re-Pooler
  function allocateBudget(state, evaluations) {
    const totalBudget = Math.max(0, Number(state.totalBudget) || 0);
    const totalSpent = Object.values(state.spentBySlot || {}).reduce((a, b) => a + (Number(b) || 0), 0);
    const remainingBudget = Math.max(0, totalBudget - totalSpent);

    const alloc = {};
    const upgradeable = [];

    for (const slot of DATA.slots) {
      const ev = evaluations[slot.id];
      const override = state.budgetOverrides && state.budgetOverrides[slot.id];
      if (override !== undefined && override !== null && override !== '') {
        alloc[slot.id] = Math.max(0, Number(override));
        continue;
      }
      if (ev.status === 'PRIORITY' || ev.status === 'UPGRADE') {
        const demand = Math.max(10, ev.severity) * slot.scarcity * (ev.modComboMultiplier || 1);
        upgradeable.push({ slotId: slot.id, demand, ev });
      } else {
        alloc[slot.id] = 0;
      }
    }

    const manualSum = Object.values(alloc).reduce((a, b) => a + b, 0);
    const pool = Math.max(0, remainingBudget - manualSum);
    const totalDemand = upgradeable.reduce((a, u) => a + u.demand, 0);

    let estPlanCost = manualSum;
    for (const u of upgradeable) {
      let share = totalDemand > 0 ? (pool * (u.demand / totalDemand)) : 0;
      // Round cleanly to whole currency units (min 1 if pool >= 1)
      if (state.currency === 'divine') {
        share = Math.max(0.5, Math.round(share * 2) / 2);
      } else {
        share = pool >= 1 ? Math.max(1, Math.round(share)) : 0;
      }
      alloc[u.slotId] = share;
      estPlanCost += share;
    }

    // For OPTIONAL / KEEP / EMPTY slots without allocation, provide a sensible browse price when clicked
    const fallbackBrowse = state.currency === 'divine' ? 1 : Math.max(2, Math.min(5, Math.round(totalBudget * 0.2) || 2));

    return {
      totalBudget,
      totalSpent,
      remainingBudget,
      estPlanCost: Math.round(estPlanCost * 10) / 10,
      bySlot: alloc,
      fallbackBrowse
    };
  }

  // Exact Trade Weighted Sum replica for a currently equipped item (powers "Beat My Current Item" floor!)
  function scoreItemWithWeights(slotId, item, weights) {
    if (!item || !item.stats || !weights) return 0;
    const s = item.stats;
    let total = 0;
    for (const [k, w] of Object.entries(weights)) {
      if (!w || w <= 0) continue;
      let val = Number(s[k]) || 0;
      // Avoid double-counting All Ele Res / All Attributes already added to single res/attr totals by parser
      if (k === 'fireRes' || k === 'coldRes' || k === 'lightRes') {
        val = Math.max(0, val - (s.allEleRes || 0));
      } else if (k === 'str' || k === 'dex' || k === 'int') {
        val = Math.max(0, val - (s.allAttr || 0));
      }
      if (val > 0) total += val * w;
    }
    return Math.round(total);
  }

  // Build slot-specific dynamic weights (SUBTRACTING old item's stats first + respecting per-slot overrides!)
  function computeSlotWeights(slotId, state, eff) {
    const oldItem = state.items[slotId];
    const slotOverrides = (state.slotWeightOverrides && state.slotWeightOverrides[slotId]) || {};
    const baseWeights = Object.assign({}, state.weights, slotOverrides);
    const s = state.sheet;

    // Effective sheet WITHOUT the old item in this slot
    const without = {
      life: s.life - (oldItem ? (oldItem.stats.life || 0) : 0),
      es: s.es - (oldItem ? ((oldItem.es || 0) + (oldItem.stats.esGlobal || 0)) : 0),
      spirit: s.spirit - (oldItem ? (oldItem.stats.spirit || 0) : 0),
      fireRes: s.fireRes - (oldItem ? (oldItem.stats.fireRes || 0) : 0),
      coldRes: s.coldRes - (oldItem ? (oldItem.stats.coldRes || 0) : 0),
      lightRes: s.lightRes - (oldItem ? (oldItem.stats.lightRes || 0) : 0),
      chaosRes: s.chaosRes - (oldItem ? (oldItem.stats.chaosRes || 0) : 0),
      str: s.str - (oldItem ? (oldItem.stats.str || 0) : 0),
      dex: s.dex - (oldItem ? (oldItem.stats.dex || 0) : 0),
      int: s.int - (oldItem ? (oldItem.stats.int || 0) : 0)
    };

    const gFire = Math.max(0, eff.targetRes - without.fireRes);
    const gCold = Math.max(0, eff.targetRes - without.coldRes);
    const gLight = Math.max(0, eff.targetRes - without.lightRes);
    const gChaos = state.flags.ci ? 0 : Math.max(0, eff.targetChaos - without.chaosRes);
    const gLife = state.flags.ci ? 0 : Math.max(0, eff.stage.targetLife - without.life);
    const gSpirit = Math.max(0, state.targetSpirit - without.spirit);

    const dyn = {};
    const notes = [];

    for (const [statKey, meta] of Object.entries(DATA.stats)) {
      if (!meta.slots.includes(slotId)) continue;
      const hasExplicitOverride = Object.prototype.hasOwnProperty.call(slotOverrides, statKey);
      let w = Number(baseWeights[statKey]) || 0;

      // Only apply automatic dynamic gap boosting when user hasn't explicitly locked a per-slot override!
      if (!hasExplicitOverride) {
        if (statKey === 'fireRes') {
          w = gFire >= 20 ? 3.5 : gFire >= 10 ? 2.6 : gFire > 0 ? 1.6 : 0.4;
        } else if (statKey === 'coldRes') {
          w = gCold >= 20 ? 3.5 : gCold >= 10 ? 2.6 : gCold > 0 ? 1.6 : 0.4;
        } else if (statKey === 'lightRes') {
          w = gLight >= 20 ? 3.5 : gLight >= 10 ? 2.6 : gLight > 0 ? 1.6 : 0.4;
        } else if (statKey === 'allEleRes') {
          const sumG = (gFire > 0 ? 1 : 0) + (gCold > 0 ? 1 : 0) + (gLight > 0 ? 1 : 0);
          w = sumG >= 3 ? 7.0 : sumG === 2 ? 5.5 : sumG === 1 ? 3.0 : 1.0;
        } else if (statKey === 'chaosRes') {
          w = state.flags.ci ? 0 : (gChaos >= 25 ? 3.2 : gChaos > 0 ? 2.2 : 0.8);
        } else if (statKey === 'life') {
          w = state.flags.ci ? 0 : (gLife >= 250 ? 1.7 : gLife >= 100 ? 1.4 : 1.0);
        } else if (statKey === 'spirit') {
          w = gSpirit > 0 ? Math.max(w, 3.2) : (w > 0 ? w * 0.5 : 0);
        } else if (statKey === 'accuracy' && eff.hasLycosidae) {
          w = Math.max(w, 0.35);
        } else if (statKey === 'str' && without.str < eff.maxReqStr) {
          w = Math.max(w, 2.5);
          notes.push(`Removing old ${slotId} drops STR to ${without.str} (need ${eff.maxReqStr}) — boosted STR weight!`);
        } else if (statKey === 'dex' && without.dex < eff.maxReqDex) {
          w = Math.max(w, 2.5);
          notes.push(`Removing old ${slotId} drops DEX to ${without.dex} (need ${eff.maxReqDex}) — boosted DEX weight!`);
        } else if (statKey === 'int' && without.int < eff.maxReqInt) {
          w = Math.max(w, 2.5);
          notes.push(`Removing old ${slotId} drops INT to ${without.int} (need ${eff.maxReqInt}) — boosted INT weight!`);
        }
      }

      if (w > 0.05) {
        dyn[statKey] = Math.round(w * 100) / 100;
      }
    }

    const overrideCount = Object.keys(slotOverrides).length;
    if (overrideCount > 0) notes.unshift(`${overrideCount} per-slot custom weight override${overrideCount > 1 ? 's' : ''} active on this slot.`);
    if (gFire >= 15) notes.push(`Fire Res gap (${without.fireRes}% -> ${eff.targetRes}%) prioritized.`);
    if (gCold >= 15) notes.push(`Cold Res gap (${without.coldRes}% -> ${eff.targetRes}%) prioritized.`);
    if (gLight >= 15) notes.push(`Lightning Res gap (${without.lightRes}% -> ${eff.targetRes}%) prioritized.`);
    if (gChaos >= 15) notes.push(`Chaos Res gap (${without.chaosRes}% -> ${eff.targetChaos}%) prioritized.`);
    if (gSpirit > 0 && ['chest', 'amulet'].includes(slotId)) notes.push(`Need +${gSpirit} Spirit — Spirit weighted high!`);

    return { weights: dyn, without, gapsWithout: { gFire, gCold, gLight, gChaos, gLife, gSpirit }, notes, overrideCount };
  }

  // 1-Click Sheet Estimator from Pasted Gear + Act/Stage + Campaign Spirit (saves typing 10 numbers!)
  function estimateSheetFromGear(state, bonusTreeRes) {
    const stage = getStage(state.stageId);
    const bonusRes = Number(bonusTreeRes) || 0;
    const lvl = Math.max(1, Number(state.level) || 42);

    // Base campaign Spirit milestones in PoE 2 1.0: Act 1-2 = 30, Act 3-5 = 60, Act 6/Maps = 100
    const baseSpirit = ['act1', 'act2'].includes(stage.id)
      ? 30
      : ['act3', 'act4', 'act5'].includes(stage.id)
        ? 60
        : 100;

    let gearLife = 0, gearEs = 0, gearSpirit = 0;
    let gearFire = 0, gearCold = 0, gearLight = 0, gearChaos = 0;
    let gearStr = 0, gearDex = 0, gearInt = 0;

    for (const slot of DATA.slots) {
      const it = state.items[slot.id];
      if (!it) continue;
      gearLife += (it.stats.life || 0);
      gearEs += (it.es || 0) + (it.stats.esGlobal || 0);
      gearSpirit += (it.stats.spirit || 0);
      gearFire += (it.stats.fireRes || 0);
      gearCold += (it.stats.coldRes || 0);
      gearLight += (it.stats.lightRes || 0);
      gearChaos += (it.stats.chaosRes || 0);
      gearStr += (it.stats.str || 0);
      gearDex += (it.stats.dex || 0);
      gearInt += (it.stats.int || 0);
    }

    // PoE 2 base Life = ~40 + 12*level + 2*STR; attributes baseline ~30-50 from tree by mid-campaign
    const baseAttr = Math.min(80, Math.round(15 + lvl * 0.9));
    const estStr = Math.max(state.sheet.str || 0, 20 + gearStr);
    const estDex = Math.max(state.sheet.dex || 0, baseAttr + gearDex);
    const estInt = Math.max(state.sheet.int || 0, 25 + gearInt);
    const estLife = state.flags.ci ? 1 : Math.round(45 + (lvl * 12) + (estStr * 2) + gearLife);

    return {
      life: estLife,
      es: Math.round(gearEs),
      spirit: baseSpirit + gearSpirit,
      fireRes: stage.penalty + bonusRes + gearFire,
      coldRes: stage.penalty + bonusRes + gearCold,
      lightRes: stage.penalty + bonusRes + gearLight,
      chaosRes: gearChaos,
      str: estStr,
      dex: estDex,
      int: estInt
    };
  }

  // Generate 1-Click Official PoE 2 Trade ?q= URL
  function buildTradeUrl(slotId, state, eff, budgetAlloc, options) {
    const opts = options || {};
    const slot = DATA.slots.find(s => s.id === slotId);
    const profile = getProfile(state.profileId);
    const oldItem = state.items[slotId];
    const maxPrice = opts.priceOverride || budgetAlloc.bySlot[slotId] || budgetAlloc.fallbackBrowse || 2;
    const maxLvl = Math.max(1, Number(state.level) || 42);
    const league = encodeURIComponent(state.league || DATA.defaultLeague);

    const queryObj = {
      query: {
        status: { option: state.instantBuyoutOnly ? 'securable' : 'available' },
        filters: {
          type_filters: {
            filters: {
              category: { option: slot.tradeCat },
              rarity: { option: 'nonunique' }
            }
          },
          req_filters: {
            filters: {
              lvl: { max: maxLvl }
            }
          },
          trade_filters: {
            filters: {
              price: {
                option: state.currency || 'exalted',
                max: maxPrice
              }
            }
          }
        }
      },
      sort: {}
    };

    // Endgame global crafting filters (Min iLvl & Uncorrupted Only)
    const minIlvl = Number(state.minIlvl) || 0;
    if (minIlvl > 0) {
      queryObj.query.filters.type_filters.filters.ilvl = { min: minIlvl };
    }
    if (state.uncorruptedOnly) {
      queryObj.query.filters.misc_filters = { filters: { corrupted: { option: 'false' } } };
    }

    const endgameCraftNotes = [];
    if (minIlvl > 0) endgameCraftNotes.push(`Min iLvl ${minIlvl}+`);
    if (state.uncorruptedOnly) endgameCraftNotes.push('Uncorrupted Only');

    const beatPct = Math.max(0, Number(state.beatEquippedPct) || 0);
    const dmgMeta = getDamageStyle(state.damageStyle);
    const activeWepMeta = getWeaponMeta(state.weaponCategory || profile.weaponCategory || 'weapon.onesword');
    const primarySkillStat = (activeWepMeta && activeWepMeta.skillStat) || (dmgMeta && dmgMeta.skillStat) || 'meleeSkills';

    // Build reusable hard AND crafting/skill filters (Open Prefix/Suffix, +Skills)
    const buildGlobalAndFilters = (targetSlotId) => {
      const f = [];
      if (state.openAffix === 'prefix') {
        f.push({ id: DATA.craftingStats.emptyPrefix, value: { min: 1 } });
      } else if (state.openAffix === 'suffix') {
        f.push({ id: DATA.craftingStats.emptySuffix, value: { min: 1 } });
      }
      const minSkills = Number(state.minSkillLevel) || 0;
      if (minSkills > 0 && primarySkillStat && DATA.stats[primarySkillStat]) {
        const sMeta = DATA.stats[primarySkillStat];
        if (sMeta.slots.includes(targetSlotId)) {
          f.push({ id: sMeta.id, value: { min: minSkills } });
        }
      }
      return f;
    };

    // Weapon specific search — STRICTLY respects user's chosen Weapon Type & Weapon Focus Mode!
    if (slotId === 'weapon') {
      const wepCat = state.weaponCategory || (oldItem && DATA.weaponTradeCategories[oldItem.itemClass]) || profile.weaponCategory || 'weapon.onesword';
      const wepMeta = getWeaponMeta(wepCat);
      const userFocus = state.weaponFocus || 'auto';
      const sortMode = userFocus !== 'auto'
        ? userFocus
        : (wepMeta.isCaster ? 'weighted' : (dmgMeta.sort === 'pdps' ? 'pdps' : wepMeta.sort));
      queryObj.query.filters.type_filters.filters.category.option = wepCat;
      delete queryObj.query.filters.type_filters.filters.rarity;

      if (['dps', 'pdps', 'edps', 'crit', 'aps'].includes(sortMode)) {
        const exp = expectedWeaponDpsForLevel(maxLvl, wepCat);
        const cur = oldItem ? (sortMode === 'pdps' ? (oldItem.physDps || oldItem.totalDps) : sortMode === 'edps' ? (oldItem.eleDps || oldItem.totalDps) : oldItem.totalDps) : 0;
        const mult = beatPct > 0 ? (1 + beatPct / 100) : 1.05;
        const minDps = Math.max(Math.round(cur * mult), Math.round(exp * 0.6));
        const dpsKey = (sortMode === 'pdps' || sortMode === 'edps') ? sortMode : 'dps';
        const eqF = {};
        eqF[dpsKey] = { min: minDps };
        const extraTags = [];
        if (sortMode === 'crit') {
          const minCrit = Math.max(8, oldItem && oldItem.critChanceLocal ? Math.round(oldItem.critChanceLocal * 10) / 10 : 8);
          eqF.crit = { min: minCrit };
          extraTags.push(`Crit ${minCrit}%+`);
        } else if (sortMode === 'aps') {
          const minAps = 1.65;
          eqF.aps = { min: minAps };
          extraTags.push(`APS ${minAps}+`);
        }
        queryObj.query.filters.equipment_filters = { filters: eqF };
        const wepAnd = buildGlobalAndFilters('weapon');
        if (wepAnd.length > 0) {
          queryObj.query.stats = [{ type: 'and', filters: wepAnd }];
          if (state.openAffix === 'prefix') extraTags.push('Open Prefix');
          if (state.openAffix === 'suffix') extraTags.push('Open Suffix');
          if (Number(state.minSkillLevel) > 0) extraTags.push(`+${state.minSkillLevel} Skills`);
        }
        queryObj.sort[dpsKey] = 'desc';
        return {
          url: `https://www.pathofexile.com/trade2/search/poe2/${league}?q=${encodeURIComponent(JSON.stringify(queryObj))}`,
          mode: `${wepMeta.label} (${sortMode.toUpperCase()})`,
          minDps,
          currentScore: cur > 0 ? Math.round(cur) : null,
          minSum: minDps,
          maxPrice,
          weightsUsed: {},
          topTags: [wepMeta.label, `Min ${minDps}+ ${dpsKey.toUpperCase()}`, ...extraTags].slice(0, 3),
          notes: [
            `Locked strictly to ${wepMeta.label} (${wepCat}), sorted by highest ${dpsKey.toUpperCase()} (floor: ${minDps}+, max Lv ${maxLvl}, <= ${maxPrice} ${state.currency}).`,
            ...(endgameCraftNotes.length > 0 ? [`Endgame filters: ${endgameCraftNotes.join(' • ')}`] : [])
          ]
        };
      }
    }

    // Off-hand category strictly respects user's Off-Hand choice (supports Shield, Buckler, Quiver, Focus, Dual Wield, None)
    if (slotId === 'offhand') {
      const chosenOh = state.offhandCategory || (oldItem && DATA.offhandTradeCategories[oldItem.itemClass]) || profile.offhandCategory || 'armour.shield';
      if (chosenOh === 'dual_wield') {
        const dwCat = state.weaponCategory || 'weapon.onesword';
        const wepMeta = getWeaponMeta(dwCat);
        queryObj.query.filters.type_filters.filters.category.option = dwCat;
        delete queryObj.query.filters.type_filters.filters.rarity;
        const exp = expectedWeaponDpsForLevel(maxLvl, dwCat);
        const minDps = Math.round(exp * 0.6);
        queryObj.query.filters.equipment_filters = { filters: { dps: { min: minDps } } };
        queryObj.sort.dps = 'desc';
        return {
          url: `https://www.pathofexile.com/trade2/search/poe2/${league}?q=${encodeURIComponent(JSON.stringify(queryObj))}`,
          mode: `Dual Wield ${wepMeta.label}`,
          maxPrice,
          weightsUsed: {},
          topTags: [`Off-Hand ${wepMeta.label}`, `Min ${minDps}+ DPS`],
          notes: [`Dual Wield mode: searching ${wepMeta.label} sorted by DPS.`]
        };
      } else if (chosenOh !== 'none') {
        queryObj.query.filters.type_filters.filters.category.option = chosenOh;
      }
    }

    // Armor defense floor (supports Single, Hybrid, and 'any' = All Defenses!)
    if (['helmet', 'chest', 'gloves', 'boots'].includes(slotId) && state.defenseType !== 'any') {
      const expDef = expectedDefenseForSlot(slotId, maxLvl, state.defenseType);
      const eqFilters = {};
      if (state.defenseType === 'evasion') eqFilters.ev = { min: Math.round(expDef * 0.55) };
      else if (state.defenseType === 'armour') eqFilters.ar = { min: Math.round(expDef * 0.55) };
      else if (state.defenseType === 'es') eqFilters.es = { min: Math.round(expDef * 0.50) };
      else if (state.defenseType === 'ar_ev') {
        eqFilters.ar = { min: Math.round(expDef * 0.28) };
        eqFilters.ev = { min: Math.round(expDef * 0.28) };
      } else if (state.defenseType === 'ev_es') {
        eqFilters.ev = { min: Math.round(expDef * 0.30) };
        eqFilters.es = { min: Math.round(expDef * 0.14) };
      } else if (state.defenseType === 'ar_es') {
        eqFilters.ar = { min: Math.round(expDef * 0.30) };
        eqFilters.es = { min: Math.round(expDef * 0.14) };
      }
      if (Object.keys(eqFilters).length > 0) {
        queryObj.query.filters.equipment_filters = { filters: eqFilters };
      }
    }

    // Compute dynamic weighted sum (including per-slot custom overrides!)
    const { weights, gapsWithout, notes, overrideCount } = computeSlotWeights(slotId, state, eff);
    const statGroups = [];

    // Hard AND requirements (Boots MS, optional +Spirit, Open Prefix/Suffix, +Skills)
    const andFilters = buildGlobalAndFilters(slotId);
    if (state.openAffix === 'prefix') notes.unshift('Crafting Filter: Must have at least 1 Open Prefix.');
    if (state.openAffix === 'suffix') notes.unshift('Crafting Filter: Must have at least 1 Open Suffix.');
    if (Number(state.minSkillLevel) > 0 && primarySkillStat && DATA.stats[primarySkillStat] && DATA.stats[primarySkillStat].slots.includes(slotId)) {
      notes.unshift(`Endgame Filter: Requires at least +${state.minSkillLevel} ${DATA.stats[primarySkillStat].short}.`);
    }
    if (endgameCraftNotes.length > 0) notes.unshift(`Endgame Filters: ${endgameCraftNotes.join(' • ')}`);

    if (slotId === 'boots') {
      andFilters.push({ id: DATA.stats.moveSpeed.id, value: { min: eff.stage.targetMs } });
    }
    if (opts.requireSpirit && gapsWithout.gSpirit > 0 && ['chest', 'amulet'].includes(slotId)) {
      andFilters.push({ id: DATA.stats.spirit.id, value: { min: Math.min(35, gapsWithout.gSpirit) } });
      notes.unshift(`Hard filter: Minimum +${Math.min(35, gapsWithout.gSpirit)} Spirit enabled!`);
    }
    if (andFilters.length > 0) {
      statGroups.push({ type: 'and', filters: andFilters });
    }

    // Build Weighted Sum group (top 12 highest-impact stats for clean PoE 2 Trade UI)
    const weightFilters = Object.entries(weights)
      .sort((a, b) => (b[1] * 10) - (a[1] * 10))
      .slice(0, 12)
      .map(([k, w]) => ({ id: DATA.stats[k].id, value: { weight: w } }));

    // Beat My Current Item Score Floor!
    const activeWeightSubset = {};
    for (const [k, w] of Object.entries(weights).sort((a, b) => (b[1] * 10) - (a[1] * 10)).slice(0, 12)) {
      activeWeightSubset[k] = w;
    }
    const currentScore = oldItem ? scoreItemWithWeights(slotId, oldItem, activeWeightSubset) : null;
    const baseMinSum = opts.requireSpirit ? 75 : (slotId === 'weapon' ? 80 : 110);
    let minSum = baseMinSum;
    if (currentScore && currentScore > 40 && beatPct > 0) {
      const targetBeat = Math.round(currentScore * (1 + beatPct / 100));
      minSum = Math.max(baseMinSum, targetBeat);
      notes.unshift(`Beat Equipped Floor: Your ${oldItem.name} scores ${currentScore} -> Trade Min set to ${minSum} (+${beatPct}%).`);
    }

    statGroups.push({
      type: 'weight',
      value: { min: minSum },
      filters: weightFilters
    });

    queryObj.query.stats = statGroups;
    const weightGroupIndex = statGroups.length - 1;
    queryObj.sort[`statgroup.${weightGroupIndex}`] = 'desc';

    const topTags = Object.entries(weights)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([k, w]) => `${DATA.stats[k].short} ${w}`);

    return {
      url: `https://www.pathofexile.com/trade2/search/poe2/${league}?q=${encodeURIComponent(JSON.stringify(queryObj))}`,
      mode: 'WEIGHTED_SUM',
      maxPrice,
      currentScore,
      minSum,
      overrideCount,
      weightsUsed: weights,
      topTags,
      notes
    };
  }

  // Side-by-side Candidate Comparison (before buying from trade!)
  function compareCandidate(slotId, candidateItem, state, eff) {
    const oldItem = state.items[slotId];
    const diff = (key) => (candidateItem.stats[key] || 0) - (oldItem ? (oldItem.stats[key] || 0) : 0);

    const deltas = {
      life: diff('life'),
      es: ((candidateItem.es || 0) + (candidateItem.stats.esGlobal || 0)) - (oldItem ? ((oldItem.es || 0) + (oldItem.stats.esGlobal || 0)) : 0),
      spirit: diff('spirit'),
      fireRes: diff('fireRes'),
      coldRes: diff('coldRes'),
      lightRes: diff('lightRes'),
      chaosRes: diff('chaosRes'),
      accuracy: diff('accuracy'),
      effectiveAccuracy: diff('accuracy') * (eff.hasLycosidae ? 2 : 1),
      moveSpeed: diff('moveSpeed'),
      attackSpeed: diff('attackSpeed'),
      flatCold: diff('flatCold'),
      flatPhys: diff('flatPhys'),
      evasion: (candidateItem.evasion || 0) - (oldItem ? (oldItem.evasion || 0) : 0),
      armour: (candidateItem.armour || 0) - (oldItem ? (oldItem.armour || 0) : 0),
      totalDps: Math.round(((candidateItem.totalDps || 0) - (oldItem ? (oldItem.totalDps || 0) : 0)) * 10) / 10,
      str: diff('str'),
      dex: diff('dex'),
      int: diff('int')
    };

    const newSheet = {
      life: state.sheet.life + deltas.life,
      es: state.sheet.es + deltas.es,
      spirit: state.sheet.spirit + deltas.spirit,
      fireRes: state.sheet.fireRes + deltas.fireRes,
      coldRes: state.sheet.coldRes + deltas.coldRes,
      lightRes: state.sheet.lightRes + deltas.lightRes,
      chaosRes: state.sheet.chaosRes + deltas.chaosRes,
      str: state.sheet.str + deltas.str,
      dex: state.sheet.dex + deltas.dex,
      int: state.sheet.int + deltas.int
    };

    const warnings = [];
    if (candidateItem.reqLevel > state.level) warnings.push(`Requires Level ${candidateItem.reqLevel} (you are Lv ${state.level})!`);
    if (newSheet.str < Math.max(eff.maxReqStr, candidateItem.reqStr)) warnings.push(`STR drops to ${newSheet.str} — below gear requirement (${Math.max(eff.maxReqStr, candidateItem.reqStr)} STR)!`);
    if (newSheet.dex < Math.max(eff.maxReqDex, candidateItem.reqDex)) warnings.push(`DEX drops to ${newSheet.dex} — below gear requirement (${Math.max(eff.maxReqDex, candidateItem.reqDex)} DEX)!`);
    if (newSheet.int < Math.max(eff.maxReqInt, candidateItem.reqInt)) warnings.push(`INT drops to ${newSheet.int} — below gear requirement (${Math.max(eff.maxReqInt, candidateItem.reqInt)} INT)!`);

    // Quick net score using slot's dynamic weights
    const { weights } = computeSlotWeights(slotId, state, eff);
    let scoreDelta = 0;
    for (const [k, w] of Object.entries(weights)) {
      if (deltas[k] !== undefined) scoreDelta += deltas[k] * w;
    }
    if (slotId === 'weapon') scoreDelta += deltas.totalDps * 2.5;
    scoreDelta += (deltas.evasion * 0.18) + (deltas.armour * 0.15);

    const verdict = warnings.length > 0 && scoreDelta < 40
      ? 'CAUTION'
      : scoreDelta > 15 ? 'UPGRADE' : scoreDelta < -15 ? 'DOWNGRADE' : 'SIDEGRADE';

    return { deltas, newSheet, warnings, scoreDelta: Math.round(scoreDelta), verdict };
  }

  return {
    getStage,
    stageIdForLevel,
    getProfile,
    getWeaponMeta,
    getDamageStyle,
    buildCustomWeights,
    scoreItemWithWeights,
    computeEffectiveStats,
    estimateSheetFromGear,
    solveFreeRunes,
    evaluateSlot,
    allocateBudget,
    computeSlotWeights,
    buildTradeUrl,
    compareCandidate
  };
})();
