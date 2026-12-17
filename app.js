// PoE 2 1.0 Gear Upgrade Coach v1.3 — Endgame Beat-Equipped Floor, Per-Slot Weights, 59 Verified Mods & Crafting Filters

(function () {
  const DATA = window.POE2_GEAR_DATA;
  const PROFILES = window.POE2_GEAR_PROFILES;
  const PARSER = window.POE2_GEAR_PARSER;
  const COACH = window.POE2_GEAR_COACH;
  const STORAGE_KEY = 'poe2_gear_coach_state_v1_3';

  let pasteMode = 'equip';
  let activeWeightTab = 'all';
  let weightSearchQuery = '';
  let currentModalUrl = '';
  let currentModalSlotId = null;
  let undoStack = []; // in-session undo snapshots

  function createDefaultState() {
    const p = COACH.getProfile('custom_blank');
    const defFlags = Object.assign({}, p.flags);
    return {
      profileId: p.id,
      className: p.className || 'Duelist',
      ascendancyId: p.ascendancyId || 'Duelist2',
      weaponCategory: p.weaponCategory || 'weapon.onesword',
      offhandCategory: p.offhandCategory || 'armour.shield',
      damageStyle: p.damageStyle || 'phys_attack',
      weaponFocus: 'auto',
      beatEquippedPct: 5,
      openAffix: 'any',
      minSkillLevel: 0,
      minIlvl: 0,
      overcapEleRes: 0,
      targetChaosRes: 0,
      uncorruptedOnly: false,
      endgameRunes: false,
      league: DATA.defaultLeague,
      stageId: 'act1',
      level: 1,
      totalBudget: 5,
      currency: 'exalted',
      targetSpirit: 30,
      defenseType: p.defenseType || 'any',
      bonusRes: 0,
      instantBuyoutOnly: false,
      flags: defFlags,
      weights: COACH.buildCustomWeights(p.defenseType || 'any', p.damageStyle || 'phys_attack', defFlags, p.weaponCategory || 'weapon.onesword'),
      slotWeightOverrides: {},
      sheet: {
        life: 60, es: 0, spirit: 0,
        fireRes: 0, coldRes: 0, lightRes: 0, chaosRes: 0,
        str: 15, dex: 15, int: 15
      },
      items: {},
      pinnedSlots: {},
      spentBySlot: {},
      budgetOverrides: {},
      requireSpiritBySlot: {},
      history: [] // last 10 swaps
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
        || localStorage.getItem('poe2_gear_coach_state_v1_2')
        || localStorage.getItem('poe2_gear_coach_state_v1_1')
        || localStorage.getItem('poe2_gear_coach_state_v1');
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const merged = Object.assign(createDefaultState(), parsed);
      const prof = COACH.getProfile(merged.profileId);
      // Migrate older saved state smoothly
      if (merged.defenseType === 'life') merged.defenseType = 'any';
      if (!parsed.className) merged.className = prof.className || 'Huntress';
      if (!parsed.ascendancyId) merged.ascendancyId = prof.ascendancyId || 'Huntress1';
      if (!parsed.weaponCategory) merged.weaponCategory = prof.weaponCategory || 'weapon.spear';
      if (!parsed.offhandCategory) merged.offhandCategory = prof.offhandCategory || 'armour.shield';
      if (!parsed.damageStyle) merged.damageStyle = prof.damageStyle || 'cold_attack';
      if (!merged.slotWeightOverrides) merged.slotWeightOverrides = {};
      return merged;
    } catch (e) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function pushUndoSnapshot() {
    undoStack.push(JSON.stringify(state));
    if (undoStack.length > 20) undoStack.shift();
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.add('hidden'), 3400);
  }

  function currShort() {
    return state.currency === 'divine' ? 'Div' : 'Ex';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function flashSheetDeltas(deltas) {
    const map = [
      ['boxLife', deltas.life, 'Life', ''],
      ['boxEs', deltas.es, 'ES', ''],
      ['boxSpirit', deltas.spirit, 'Spirit', ''],
      ['boxFire', deltas.fireRes, 'Fire', '%'],
      ['boxCold', deltas.coldRes, 'Cold', '%'],
      ['boxLight', deltas.lightRes, 'Light', '%'],
      ['boxChaos', deltas.chaosRes, 'Chaos', '%'],
      ['boxStr', deltas.str, 'STR', ''],
      ['boxDex', deltas.dex, 'DEX', ''],
      ['boxInt', deltas.int, 'INT', '']
    ];
    const summaryParts = [];
    for (const [boxId, val, lbl, sfx] of map) {
      const box = document.getElementById(boxId);
      if (!box) continue;
      box.classList.remove('flash-up', 'flash-down');
      if (val && val !== 0) {
        box.classList.add(val > 0 ? 'flash-up' : 'flash-down');
        summaryParts.push(`${val > 0 ? '+' : ''}${val}${sfx} ${lbl}`);
      }
    }
    const banner = document.getElementById('sheetDeltaBanner');
    if (summaryParts.length > 0 && banner) {
      banner.textContent = 'Last Swap: ' + summaryParts.slice(0, 5).join(' • ');
      banner.classList.remove('hidden');
      clearTimeout(flashSheetDeltas._timer);
      flashSheetDeltas._timer = setTimeout(() => {
        banner.classList.add('hidden');
        for (const [boxId] of map) {
          const b = document.getElementById(boxId);
          if (b) b.classList.remove('flash-up', 'flash-down');
        }
      }, 6000);
    }
    return summaryParts;
  }

  function populateAscendancySelect(className, selectedAscId) {
    const cls = DATA.classes.find(c => c.id === className) || DATA.classes[0];
    const ascSel = document.getElementById('selectAscendancy');
    ascSel.innerHTML = cls.ascendancies.map(a =>
      `<option value="${a.id}">${escapeHtml(a.name)}</option>`
    ).join('');
    const valid = cls.ascendancies.some(a => a.id === selectedAscId);
    ascSel.value = valid ? selectedAscId : cls.ascendancies[0].id;
    state.ascendancyId = ascSel.value;
  }

  function initSelects() {
    document.getElementById('selectProfile').innerHTML = PROFILES.archetypes.map(p =>
      `<option value="${p.id}">${escapeHtml(p.name)}</option>`
    ).join('');

    document.getElementById('selectClass').innerHTML = DATA.classes.map(c =>
      `<option value="${c.id}">${escapeHtml(c.name)}</option>`
    ).join('');

    document.getElementById('selectWeapon').innerHTML = DATA.weaponOptions.map(w =>
      `<option value="${w.id}">${escapeHtml(w.label)}</option>`
    ).join('');

    document.getElementById('selectOffhand').innerHTML = DATA.offhandOptions.map(o =>
      `<option value="${o.id}">${escapeHtml(o.label)}</option>`
    ).join('');

    document.getElementById('selectDefense').innerHTML = DATA.defenseOptions.map(d =>
      `<option value="${d.id}">${escapeHtml(d.label)}</option>`
    ).join('');

    document.getElementById('selectDamageStyle').innerHTML = DATA.damageStyleOptions.map(d =>
      `<option value="${d.id}">${escapeHtml(d.label)}</option>`
    ).join('');

    document.getElementById('selectWeaponFocus').innerHTML = DATA.weaponFocusOptions.map(w =>
      `<option value="${w.id}">${escapeHtml(w.label)}</option>`
    ).join('');

    document.getElementById('selectLeague').innerHTML = DATA.leagues.map(l =>
      `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`
    ).join('');

    document.getElementById('selectStage').innerHTML = DATA.stages.map(s =>
      `<option value="${s.id}">${escapeHtml(s.label)} (${s.penalty}% Res)</option>`
    ).join('');
  }

  function updateEndgameBadge() {
    const badge = document.getElementById('endgameFilterBadge');
    if (!badge) return;
    let count = 0;
    if (state.weaponFocus && state.weaponFocus !== 'auto') count++;
    if (state.openAffix && state.openAffix !== 'any') count++;
    if (Number(state.minSkillLevel) > 0) count++;
    if (Number(state.minIlvl) > 0) count++;
    if (Number(state.overcapEleRes) > 0) count++;
    if (Number(state.targetChaosRes) > 0) count++;
    if (state.uncorruptedOnly) count++;
    if (state.endgameRunes) count++;
    if (count > 0) {
      badge.textContent = String(count);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function syncInputsFromState() {
    document.getElementById('selectProfile').value = state.profileId;
    document.getElementById('selectClass').value = state.className || 'Duelist';
    populateAscendancySelect(state.className || 'Duelist', state.ascendancyId);
    document.getElementById('selectWeapon').value = state.weaponCategory || 'weapon.onesword';
    document.getElementById('selectOffhand').value = state.offhandCategory || 'armour.shield';
    document.getElementById('selectDefense').value = state.defenseType || 'any';
    document.getElementById('selectDamageStyle').value = state.damageStyle || 'phys_attack';
    document.getElementById('selectWeaponFocus').value = state.weaponFocus || 'auto';
    document.getElementById('selectBeatEquipped').value = String(state.beatEquippedPct !== undefined ? state.beatEquippedPct : 5);
    document.getElementById('selectOpenAffix').value = state.openAffix || 'any';
    document.getElementById('selectMinSkillLevel').value = String(state.minSkillLevel || 0);
    document.getElementById('inputMinIlvl').value = state.minIlvl || 0;
    document.getElementById('selectOvercapRes').value = String(state.overcapEleRes || 0);
    document.getElementById('selectTargetChaos').value = String(state.targetChaosRes || 0);
    document.getElementById('flagUncorrupted').checked = !!state.uncorruptedOnly;
    document.getElementById('flagEndgameRunes').checked = !!state.endgameRunes;
    document.getElementById('selectLeague').value = state.league;
    document.getElementById('selectStage').value = state.stageId;
    document.getElementById('inputLevel').value = state.level;
    document.getElementById('inputBudget').value = state.totalBudget;
    document.getElementById('selectCurrency').value = state.currency;
    document.getElementById('inputTargetSpirit').value = state.targetSpirit;
    document.getElementById('inputBonusRes').value = state.bonusRes !== undefined ? state.bonusRes : 20;
    document.getElementById('flagLycosidae').checked = !!state.flags.lycosidae;
    document.getElementById('flagBeastial').checked = !!state.flags.beastialSkin;
    document.getElementById('flagCI').checked = !!state.flags.ci;
    document.getElementById('flagInstantBuyout').checked = !!state.instantBuyoutOnly;

    const prof = COACH.getProfile(state.profileId);
    document.getElementById('profileDesc').textContent = prof.description;

    document.getElementById('sheetLife').value = state.sheet.life;
    document.getElementById('sheetEs').value = state.sheet.es;
    document.getElementById('sheetSpirit').value = state.sheet.spirit;
    document.getElementById('sheetFire').value = state.sheet.fireRes;
    document.getElementById('sheetCold').value = state.sheet.coldRes;
    document.getElementById('sheetLight').value = state.sheet.lightRes;
    document.getElementById('sheetChaos').value = state.sheet.chaosRes;
    document.getElementById('sheetStr').value = state.sheet.str;
    document.getElementById('sheetDex').value = state.sheet.dex;
    document.getElementById('sheetInt').value = state.sheet.int;
    updateEndgameBadge();
  }

  function renderAll() {
    saveState();
    const eff = COACH.computeEffectiveStats(state);
    const evaluations = {};
    for (const slot of DATA.slots) {
      evaluations[slot.id] = COACH.evaluateSlot(slot, state, eff);
    }
    const budgetAlloc = COACH.allocateBudget(state, evaluations);
    const runePlan = COACH.solveFreeRunes(state, eff);

    renderSheetHints(eff);
    renderBudgetPanel(budgetAlloc);
    renderPaperDoll(eff, evaluations, budgetAlloc);
    renderPriorityQueue(eff, evaluations, budgetAlloc);
    renderRuneSolver(runePlan, eff);
    renderHistoryPanel();
    renderWeightsEditor();
    updateEndgameBadge();
  }

  function setHint(id, text, cls) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = 'stat-hint ' + cls;
  }

  function renderSheetHints(eff) {
    document.getElementById('stagePenaltyTag').textContent =
      `${eff.stage.label.split(' ')[0]} ${eff.stage.label.split(' ')[1] || ''}: ${eff.stage.penalty}% Res`;

    if (state.flags.ci) {
      setHint('gapLife', 'CI Active', 'hint-ok');
    } else if (eff.gaps.life > 0) {
      setHint('gapLife', `Need +${eff.gaps.life}`, eff.gaps.life >= 250 ? 'hint-bad' : 'hint-warn');
    } else {
      setHint('gapLife', 'Healthy', 'hint-ok');
    }

    if (eff.gaps.es > 0) setHint('gapEs', `Need +${eff.gaps.es}`, 'hint-warn');
    else setHint('gapEs', (['es', 'ev_es', 'ar_es'].includes(state.defenseType) || state.flags.ci) ? 'Solid' : '-', 'hint-ok');

    if (eff.gaps.spirit > 0) setHint('gapSpirit', `Need +${eff.gaps.spirit}`, 'hint-warn');
    else setHint('gapSpirit', 'Met', 'hint-ok');

    const resHint = (elId, cur) => {
      const g = eff.targetRes - cur;
      if (g <= 0) setHint(elId, 'CAPPED', 'hint-ok');
      else setHint(elId, `Need +${g}%`, g >= 20 ? 'hint-bad' : 'hint-warn');
    };
    resHint('gapFire', state.sheet.fireRes);
    resHint('gapCold', state.sheet.coldRes);
    resHint('gapLight', state.sheet.lightRes);

    if (eff.gaps.chaosRes > 0) setHint('gapChaos', `Target +${eff.gaps.chaosRes}%`, 'hint-warn');
    else setHint('gapChaos', 'Good', 'hint-ok');

    setHint('gapStr', eff.gaps.str > 0 ? `Need +${eff.gaps.str}` : (eff.maxReqStr ? `Req ${eff.maxReqStr}` : 'OK'), eff.gaps.str > 0 ? 'hint-bad' : 'hint-ok');
    setHint('gapDex', eff.gaps.dex > 0 ? `Need +${eff.gaps.dex}` : (eff.maxReqDex ? `Req ${eff.maxReqDex}` : 'OK'), eff.gaps.dex > 0 ? 'hint-bad' : 'hint-ok');
    setHint('gapInt', eff.gaps.int > 0 ? `Need +${eff.gaps.int}` : (eff.maxReqInt ? `Req ${eff.maxReqInt}` : 'OK'), eff.gaps.int > 0 ? 'hint-bad' : 'hint-ok');
  }

  function renderBudgetPanel(b) {
    const unit = currShort();
    document.getElementById('budgetStatusPill').textContent = `${b.remainingBudget} ${unit} Left`;
    document.getElementById('metricTotalBudget').textContent = `${b.totalBudget} ${unit}`;
    document.getElementById('metricSpent').textContent = `${b.totalSpent} ${unit}`;
    document.getElementById('metricEstCost').textContent = `${b.estPlanCost} ${unit}`;
    document.getElementById('metricRemaining').textContent = `${b.remainingBudget} ${unit}`;

    const denom = Math.max(1, b.totalBudget);
    const pctSpent = Math.min(100, (b.totalSpent / denom) * 100);
    const pctPlanned = Math.min(100 - pctSpent, (b.estPlanCost / denom) * 100);
    document.getElementById('budgetBarSpent').style.width = `${pctSpent}%`;
    document.getElementById('budgetBarPlanned').style.width = `${pctPlanned}%`;
  }

  function formatItemChips(slot, it, eff) {
    if (!it) return `<span class="mini-chip">${escapeHtml(slot.modPoolNote)}</span>`;
    const chips = [];
    if (it.totalDps > 0) chips.push(`<span class="mini-chip chip-acc">${it.totalDps} DPS</span>`);
    if (it.evasion > 0) chips.push(`<span class="mini-chip">${it.evasion} EV</span>`);
    if (it.armour > 0) chips.push(`<span class="mini-chip">${it.armour} AR</span>`);
    if (it.es > 0) chips.push(`<span class="mini-chip">${it.es} ES</span>`);
    if (it.stats.life > 0) chips.push(`<span class="mini-chip">+${it.stats.life} Life</span>`);
    if (it.stats.spirit > 0) chips.push(`<span class="mini-chip chip-acc">+${it.stats.spirit} Spirit</span>`);
    if (it.stats.moveSpeed > 0) chips.push(`<span class="mini-chip">+${it.stats.moveSpeed}% MS</span>`);
    if (it.stats.fireRes !== 0) chips.push(`<span class="mini-chip ${it.stats.fireRes < 0 ? 'chip-neg' : ''}">${it.stats.fireRes > 0 ? '+' : ''}${it.stats.fireRes}% Fire</span>`);
    if (it.stats.coldRes !== 0) chips.push(`<span class="mini-chip ${it.stats.coldRes < 0 ? 'chip-neg' : ''}">${it.stats.coldRes > 0 ? '+' : ''}${it.stats.coldRes}% Cold</span>`);
    if (it.stats.lightRes !== 0) chips.push(`<span class="mini-chip ${it.stats.lightRes < 0 ? 'chip-neg' : ''}">${it.stats.lightRes > 0 ? '+' : ''}${it.stats.lightRes}% Light</span>`);
    if (it.stats.chaosRes > 0) chips.push(`<span class="mini-chip">+${it.stats.chaosRes}% Chaos</span>`);
    if (it.stats.accuracy > 0) {
      const accTxt = eff.hasLycosidae ? `+${it.stats.accuracy} Acc (${it.stats.accuracy * 2}x2)` : `+${it.stats.accuracy} Acc`;
      chips.push(`<span class="mini-chip chip-acc">${accTxt}</span>`);
    }
    if (it.stats.flatCold > 0) chips.push(`<span class="mini-chip">+${Math.round(it.stats.flatCold)} Avg Cold</span>`);
    if (it.stats.flatPhys > 0) chips.push(`<span class="mini-chip">+${Math.round(it.stats.flatPhys)} Avg Phys</span>`);
    if (it.stats.physDmgPct > 0) chips.push(`<span class="mini-chip">+${it.stats.physDmgPct}% Phys</span>`);
    if (it.stats.eleDmgAttacks > 0) chips.push(`<span class="mini-chip">+${it.stats.eleDmgAttacks}% Ele Atk</span>`);
    if (it.stats.attackSpeed > 0) chips.push(`<span class="mini-chip">+${it.stats.attackSpeed}% AS</span>`);
    if (it.stats.skillSpeed > 0) chips.push(`<span class="mini-chip">+${it.stats.skillSpeed}% Skill Spd</span>`);
    if (it.stats.meleeSkills > 0) chips.push(`<span class="mini-chip chip-acc">+${it.stats.meleeSkills} Melee</span>`);
    if (it.stats.projSkills > 0) chips.push(`<span class="mini-chip chip-acc">+${it.stats.projSkills} Proj</span>`);
    if (it.stats.spellSkills > 0) chips.push(`<span class="mini-chip chip-acc">+${it.stats.spellSkills} Spell</span>`);
    if (it.stats.minionSkills > 0) chips.push(`<span class="mini-chip chip-acc">+${it.stats.minionSkills} Minion</span>`);
    if (it.stats.deflectEv > 0) chips.push(`<span class="mini-chip">${it.stats.deflectEv}% Deflect</span>`);
    if (it.stats.deflectAr > 0) chips.push(`<span class="mini-chip">${it.stats.deflectAr}% Deflect</span>`);
    if (it.stats.extraCold > 0) chips.push(`<span class="mini-chip">+${it.stats.extraCold}% Extra Cold</span>`);
    if (it.stats.extraFire > 0) chips.push(`<span class="mini-chip">+${it.stats.extraFire}% Extra Fire</span>`);
    if (it.stats.extraLight > 0) chips.push(`<span class="mini-chip">+${it.stats.extraLight}% Extra Light</span>`);
    if (it.stats.extraChaos > 0) chips.push(`<span class="mini-chip">+${it.stats.extraChaos}% Extra Chaos</span>`);
    if (it.charmSlots > 0) chips.push(`<span class="mini-chip">${it.charmSlots} Charms</span>`);
    if (it.openPrefixes !== null && (it.openPrefixes > 0 || it.openSuffixes > 0)) {
      chips.push(`<span class="mini-chip">${it.openPrefixes}P/${it.openSuffixes}S open</span>`);
    }
    if (slot.maxSockets > 0) {
      const openNow = it.socketsEmpty || 0;
      const filledNow = it.socketsFilled || 0;
      const canAdd = it.isCorrupted ? 0 : Math.max(0, slot.maxSockets - (it.socketsTotal || 0));
      if (openNow > 0) {
        chips.push(`<span class="mini-chip chip-sock">${openNow} empty socket${openNow > 1 ? 's' : ''}</span>`);
      }
      if (canAdd > 0) {
        chips.push(`<span class="mini-chip">${it.socketsTotal || 0}/${slot.maxSockets} sockets (+${canAdd} Artificer)</span>`);
      } else if (filledNow > 0 && openNow === 0) {
        chips.push(`<span class="mini-chip">${filledNow}/${it.socketsTotal} rune${filledNow > 1 ? 's' : ''} filled</span>`);
      }
    }
    return chips.join('');
  }

  function renderPaperDoll(eff, evaluations, budgetAlloc) {
    const container = document.getElementById('paperDollGrid');
    const unit = currShort();
    let pastedCount = 0;

    // Identify #1 top bottleneck slot for gold START HERE glow
    let topSlotId = null;
    let topSev = 34;
    for (const slot of DATA.slots) {
      if (state.items[slot.id]) pastedCount++;
      const ev = evaluations[slot.id];
      if ((ev.status === 'PRIORITY' || ev.status === 'UPGRADE') && ev.severity > topSev) {
        topSev = ev.severity;
        topSlotId = slot.id;
      }
    }

    const sections = [
      { title: 'Weapons & Off-Hand', ids: ['weapon', 'offhand'] },
      { title: 'Armour', ids: ['helmet', 'chest', 'gloves', 'boots'] },
      { title: 'Jewelry & Belt', ids: ['amulet', 'belt', 'ring1', 'ring2'] }
    ];

    const renderSlotCard = (slot) => {
      const it = state.items[slot.id];
      const ev = evaluations[slot.id];
      const isTop = slot.id === topSlotId;
      const isPinned = !!(state.pinnedSlots && state.pinnedSlots[slot.id]);
      const reqSpirit = !!(state.requireSpiritBySlot && state.requireSpiritBySlot[slot.id]);
      const slotBudget = budgetAlloc.bySlot[slot.id] || 0;
      const effectiveSearchPrice = slotBudget > 0 ? slotBudget : budgetAlloc.fallbackBrowse;
      const trade = COACH.buildTradeUrl(slot.id, state, eff, budgetAlloc, {
        priceOverride: effectiveSearchPrice,
        requireSpirit: reqSpirit
      });
      const spent = (state.spentBySlot && state.spentBySlot[slot.id]) || 0;

      const nameHtml = it
        ? `<div class="slot-item-name rarity-${escapeHtml(it.rarity)}">${escapeHtml(it.name)}${it.reqLevel ? ` <small style="color:#94a3b8;font-weight:400">(Lv ${it.reqLevel})</small>` : ''}</div>`
        : `<div class="slot-item-name rarity-Empty">Not pasted yet (Ctrl+V anytime)</div>`;

      const spiritToggleHtml = (['chest', 'amulet'].includes(slot.id) && eff.gaps.spirit > 0)
        ? `<label class="toggle-chip compact-chip" title="Require +Spirit as a hard AND filter on this slot's Trade link">
             <input type="checkbox" data-spirit-slot="${slot.id}" ${reqSpirit ? 'checked' : ''} />
             <span>Req +${Math.min(35, eff.gaps.spirit)} Spirit</span>
           </label>`
        : '';

      const scoreFloorHtml = (trade.currentScore > 0 && Number(state.beatEquippedPct) > 0 && trade.mode === 'WEIGHTED_SUM')
        ? `<span class="slot-score-pill" title="Equipped item Weighted Sum score vs Trade search minimum">Score ${trade.currentScore} &rarr; Min ${trade.minSum}</span>`
        : '';

      const focusHtml = ((trade.topTags && trade.topTags.length > 0) || scoreFloorHtml) && ev.status !== 'KEEP'
        ? `<div class="slot-focus-row"><span class="focus-label">Search Focus:</span>${scoreFloorHtml}${trade.topTags.map(t => `<span class="focus-pill">${escapeHtml(t)}</span>`).join('')}</div>`
        : '';

      const slotHeading = slot.id === 'weapon'
        ? `Main Hand • ${COACH.getWeaponMeta(state.weaponCategory).label}`
        : slot.id === 'offhand'
          ? `Off-Hand • ${(DATA.offhandOptions.find(o => o.id === state.offhandCategory) || DATA.offhandOptions[0]).label}`
          : slot.label;

      const isOffhandDisabled = slot.id === 'offhand' && state.offhandCategory === 'none';
      const hasSlotOverrides = state.slotWeightOverrides && state.slotWeightOverrides[slot.id] && Object.keys(state.slotWeightOverrides[slot.id]).length > 0;

      return `
        <div class="slot-card status-${ev.status} ${isTop ? 'top-bottleneck' : ''}">
          <div class="slot-top">
            <div class="slot-title-wrap">
              <span class="slot-label">${isTop ? '<span style="color:var(--gold)">&#9733; START HERE • </span>' : ''}${escapeHtml(slotHeading)}${spent > 0 ? ` • Paid ${spent} ${unit}` : ''}</span>
              ${nameHtml}
            </div>
            <span class="pill pill-${ev.status}">${ev.status}${ev.status !== 'KEEP' && ev.status !== 'EMPTY' ? ` (${ev.severity})` : ''}</span>
          </div>
          <div class="slot-stats-chips">${formatItemChips(slot, it, eff)}</div>
          <p class="slot-reason">${escapeHtml(ev.reasons[0] || '')}</p>
          ${focusHtml}
          <div class="slot-budget-row">
            <div class="budget-stepper" title="Adjust max price for this slot's 1-click Trade search">
              <button class="btn btn-xs btn-ghost" data-nudge="${slot.id}" data-delta="-1">-1</button>
              <span class="stepper-val">${effectiveSearchPrice} ${unit}</span>
              <button class="btn btn-xs btn-ghost" data-nudge="${slot.id}" data-delta="1">+1</button>
              <button class="btn btn-xs btn-ghost" data-nudge="${slot.id}" data-delta="5">+5</button>
            </div>
            <div class="slot-actions">
              ${spiritToggleHtml}
              ${!isOffhandDisabled ? `<button class="btn btn-xs ${hasSlotOverrides ? 'btn-secondary' : 'btn-ghost'}" data-inspect="${slot.id}" title="View &amp; edit per-slot Weighted Sum stats">${hasSlotOverrides ? 'Weights*' : 'Weights'}</button>` : ''}
              <button class="btn btn-xs ${isPinned ? 'btn-gold' : 'btn-ghost'}" data-pin="${slot.id}" title="Pin as KEEP (allocates 0 budget)">${isPinned ? 'Pinned' : 'Keep'}</button>
              ${it ? `<button class="btn btn-xs btn-danger-ghost" data-clear-slot="${slot.id}" title="Remove item from this slot">&times;</button>` : ''}
              ${!isOffhandDisabled ? `<a class="btn btn-xs btn-gold" href="${trade.url}" target="_blank" rel="noopener">Trade &#8599;</a>` : '<span class="pill pill-muted">2H Active</span>'}
            </div>
          </div>
        </div>
      `;
    };

    container.innerHTML = sections.map(sec => {
      const cards = sec.ids.map(id => renderSlotCard(DATA.slots.find(s => s.id === id))).join('');
      return `<div class="doll-section-title">${sec.title}</div><div class="paper-doll-grid">${cards}</div>`;
    }).join('');

    document.getElementById('gearSummaryBadge').textContent = `${pastedCount} / 10 slots pasted`;
    const qs = document.getElementById('quickStartBanner');
    if (qs) qs.classList.toggle('hidden', pastedCount > 0);

    container.querySelectorAll('[data-nudge]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-nudge');
        const delta = Number(btn.getAttribute('data-delta'));
        const cur = (state.budgetOverrides[sid] !== undefined)
          ? state.budgetOverrides[sid]
          : (budgetAlloc.bySlot[sid] || budgetAlloc.fallbackBrowse);
        state.budgetOverrides[sid] = Math.max(1, cur + delta);
        renderAll();
      });
    });

    container.querySelectorAll('[data-pin]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-pin');
        state.pinnedSlots[sid] = !state.pinnedSlots[sid];
        if (state.pinnedSlots[sid]) delete state.budgetOverrides[sid];
        renderAll();
      });
    });

    container.querySelectorAll('[data-spirit-slot]').forEach(chk => {
      chk.addEventListener('change', () => {
        const sid = chk.getAttribute('data-spirit-slot');
        state.requireSpiritBySlot[sid] = chk.checked;
        renderAll();
      });
    });

    container.querySelectorAll('[data-inspect]').forEach(btn => {
      btn.addEventListener('click', () => {
        openWeightInspector(btn.getAttribute('data-inspect'), eff, budgetAlloc);
      });
    });

    container.querySelectorAll('[data-clear-slot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-clear-slot');
        pushUndoSnapshot();
        delete state.items[sid];
        delete state.spentBySlot[sid];
        delete state.budgetOverrides[sid];
        renderAll();
        showToast(`Cleared ${sid.toUpperCase()} slot.`);
      });
    });
  }

  function renderPriorityQueue(eff, evaluations, budgetAlloc) {
    const list = document.getElementById('priorityQueueList');
    const unit = currShort();
    const ranked = DATA.slots
      .map(s => ({ slot: s, ev: evaluations[s.id] }))
      .filter(x => x.ev.status === 'PRIORITY' || x.ev.status === 'UPGRADE')
      .sort((a, b) => b.ev.severity - a.ev.severity);

    if (ranked.length === 0) {
      list.innerHTML = `<div class="panel-note" style="margin:0;">No urgent upgrade bottlenecks detected! Paste items or save Exalts for your next level breakpoint.</div>`;
      return;
    }

    list.innerHTML = ranked.map((x, idx) => {
      const price = budgetAlloc.bySlot[x.slot.id] || budgetAlloc.fallbackBrowse;
      const reqSpirit = !!(state.requireSpiritBySlot && state.requireSpiritBySlot[x.slot.id]);
      const trade = COACH.buildTradeUrl(x.slot.id, state, eff, budgetAlloc, { priceOverride: price, requireSpirit: reqSpirit });
      return `
        <div class="priority-item">
          <div class="priority-info">
            <div class="priority-title">
              <span class="pill pill-${x.ev.status}">#${idx + 1}</span>
              <span>${escapeHtml(x.slot.short)}</span>
              <span style="color:var(--gold);font-size:12px;">(${price} ${unit})</span>
            </div>
            <div class="priority-sub">${escapeHtml(x.ev.reasons[0])}</div>
          </div>
          <a class="btn btn-xs btn-gold" href="${trade.url}" target="_blank" rel="noopener">Search &#8599;</a>
        </div>
      `;
    }).join('');
  }

  function renderRuneSolver(plan) {
    const pill = document.getElementById('runeSocketsPill');
    const box = document.getElementById('runeSolverContent');
    pill.textContent = `${plan.totalSocketsAvailable} armor socket${plan.totalSocketsAvailable === 1 ? '' : 's'} free`;

    const parts = [];
    if (plan.totalSocketsAvailable === 0 && !plan.weaponAdvice) {
      parts.push(`<div class="panel-note" style="margin:0;">Paste your equipped armor/weapon to calculate free 0-Exalt Rune upgrades.</div>`);
    } else {
      if (plan.armorAssignments.length > 0) {
        const modeTag = plan.isEndgameRunes ? 'Endgame Greater Runes & Soul Cores' : 'Campaign Runes';
        parts.push(`<div class="panel-note" style="margin:0;"><strong>${modeTag}</strong> (${plan.artificersNeeded > 0 ? `needs ${plan.artificersNeeded} Artificer's Orb${plan.artificersNeeded > 1 ? 's' : ''}` : 'all sockets ready!'}):</div>`);
        for (const a of plan.armorAssignments) {
          parts.push(`<div class="rune-row"><strong>${a.count}x ${escapeHtml(a.rune)}</strong><span style="color:var(--green)">${escapeHtml(a.gain)}</span></div>`);
        }
        parts.push(`
          <div class="rune-projected">
            <strong>Projected Resists After Free Runes:</strong>
            Fire <strong>${plan.projectedRes.fireRes}%</strong> •
            Cold <strong>${plan.projectedRes.coldRes}%</strong> •
            Lightning <strong>${plan.projectedRes.lightRes}%</strong>
          </div>
        `);
      }
      if (plan.weaponAdvice) {
        parts.push(`<div class="rune-row" style="border-color:rgba(224,179,84,0.45);"><span><strong>Weapon:</strong> ${escapeHtml(plan.weaponAdvice.text)}</span></div>`);
      }
    }
    box.innerHTML = parts.join('');
  }

  function renderHistoryPanel() {
    const list = document.getElementById('upgradeHistoryList');
    const btnUndo = document.getElementById('btnUndoLast');
    btnUndo.disabled = undoStack.length === 0;

    if (!state.history || state.history.length === 0) {
      list.innerHTML = `<div class="panel-note" style="margin:0;">Swaps &amp; stat gains appear here with 1-click Undo.</div>`;
      return;
    }

    list.innerHTML = state.history.slice(0, 8).map(h => `
      <div class="history-row">
        <div><strong>${escapeHtml(h.slotShort)}:</strong> ${escapeHtml(h.label)} ${h.cost ? `<span style="color:var(--gold)">(${h.cost} ${currShort()})</span>` : ''}</div>
        ${h.summary ? `<div class="history-deltas">${escapeHtml(h.summary)}</div>` : ''}
      </div>
    `).join('');
  }

  function renderWeightsEditor() {
    const grid = document.getElementById('weightsEditorGrid');
    const q = (weightSearchQuery || '').trim().toLowerCase();
    const entries = Object.entries(DATA.stats).filter(([k, m]) => {
      const tabOk = activeWeightTab === 'all' || m.group === activeWeightTab;
      if (!tabOk) return false;
      if (!q) return true;
      return m.label.toLowerCase().includes(q) || m.short.toLowerCase().includes(q) || k.toLowerCase().includes(q);
    });

    if (entries.length === 0) {
      grid.innerHTML = `<div class="panel-note" style="grid-column:1/-1;margin:0;">No stats match "${escapeHtml(weightSearchQuery)}".</div>`;
      return;
    }

    grid.innerHTML = entries.map(([key, meta]) => {
      const val = state.weights[key] !== undefined ? state.weights[key] : 0;
      return `
        <div class="weight-row" title="${escapeHtml(meta.label)} (${meta.id})">
          <span>${escapeHtml(meta.short)}</span>
          <input type="number" step="0.1" min="0" max="200" value="${val}" data-weight-key="${key}" />
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-weight-key]').forEach(inp => {
      inp.addEventListener('change', () => {
        const k = inp.getAttribute('data-weight-key');
        state.weights[k] = Math.max(0, Number(inp.value) || 0);
        renderAll();
      });
    });
  }

  function openWeightInspector(slotId, eff, budgetAlloc) {
    currentModalSlotId = slotId;
    const slot = DATA.slots.find(s => s.id === slotId);
    const price = budgetAlloc.bySlot[slotId] || budgetAlloc.fallbackBrowse;
    const reqSpirit = !!(state.requireSpiritBySlot && state.requireSpiritBySlot[slotId]);
    const trade = COACH.buildTradeUrl(slotId, state, eff, budgetAlloc, { priceOverride: price, requireSpirit: reqSpirit });
    currentModalUrl = trade.url;

    document.getElementById('modalTitle').textContent = `${slot.label} — Per-Slot Weights & Trade Search`;
    document.getElementById('modalTradeLink').href = trade.url;

    const scoreSummary = (trade.currentScore > 0 && trade.mode === 'WEIGHTED_SUM')
      ? ` • Equipped Score: <strong style="color:var(--green)">${trade.currentScore}</strong> &rarr; Min: <strong>${trade.minSum}</strong>`
      : '';

    let html = `<p style="margin-top:0;color:var(--text-muted)">Max Level: <strong>${state.level}</strong> • Max Price: <strong>${trade.maxPrice} ${currShort()}</strong> • Mode: <strong>${trade.mode}</strong>${scoreSummary}</p>`;
    if (trade.notes && trade.notes.length > 0) {
      html += `<ul style="margin:6px 0 12px 18px;padding:0;color:#fde68a;">` +
        trade.notes.map(n => `<li>${escapeHtml(n)}</li>`).join('') + `</ul>`;
    }

    // List ALL rollable stats on this slot (active weights first, then 0-weight rollable stats so users can enable any endgame mod per-slot!)
    const slotOverrides = (state.slotWeightOverrides && state.slotWeightOverrides[slotId]) || {};
    const rollableStats = Object.entries(DATA.stats)
      .filter(([k, m]) => m.slots.includes(slotId))
      .map(([k, m]) => {
        const activeW = trade.weightsUsed && trade.weightsUsed[k] !== undefined
          ? trade.weightsUsed[k]
          : (Object.prototype.hasOwnProperty.call(slotOverrides, k) ? slotOverrides[k] : (state.weights[k] || 0));
        return { key: k, meta: m, weight: activeW, isOverride: Object.prototype.hasOwnProperty.call(slotOverrides, k) };
      })
      .sort((a, b) => (b.weight - a.weight) || a.meta.label.localeCompare(b.meta.label));

    html += `<p style="margin:0 0 8px;font-size:11.5px;color:var(--text-muted);">Edit any number below to override weights <strong>for ${escapeHtml(slot.short)} only</strong> (updates the Trade link live! Top 12 non-zero stats are sent to PoE 2 Trade).</p>`;
    html += `<table class="weight-table"><thead><tr><th>Rollable Stat on ${escapeHtml(slot.short)}</th><th>Slot Weight</th><th>Trade API ID</th></tr></thead><tbody>`;
    for (const row of rollableStats) {
      html += `<tr>
        <td>${escapeHtml(row.meta.label)}${row.isOverride ? ' <span class="pill pill-gold" style="font-size:9.5px;padding:0 5px;">Custom</span>' : ''}</td>
        <td><input type="number" step="0.1" min="0" max="200" value="${row.weight}" class="modal-weight-input" data-slot-weight-key="${row.key}" /></td>
        <td style="font-family:monospace;font-size:11px;color:#94a3b8">${row.meta.id}</td>
      </tr>`;
    }
    html += `</tbody></table>`;

    const bodyEl = document.getElementById('modalBody');
    bodyEl.innerHTML = html;
    bodyEl.querySelectorAll('[data-slot-weight-key]').forEach(inp => {
      inp.addEventListener('change', () => {
        const key = inp.getAttribute('data-slot-weight-key');
        const val = Math.max(0, Number(inp.value) || 0);
        state.slotWeightOverrides = state.slotWeightOverrides || {};
        state.slotWeightOverrides[slotId] = state.slotWeightOverrides[slotId] || {};
        state.slotWeightOverrides[slotId][key] = val;
        // If weapon slot gets a custom weight edited while weaponFocus is auto/dps, keep it seamless
        renderAll();
        const freshEff = COACH.computeEffectiveStats(state);
        const freshEvals = {};
        for (const s of DATA.slots) freshEvals[s.id] = COACH.evaluateSlot(s, state, freshEff);
        const freshBudget = COACH.allocateBudget(state, freshEvals);
        openWeightInspector(slotId, freshEff, freshBudget);
      });
    });

    document.getElementById('weightModal').classList.remove('hidden');
  }

  // Smart Ring 1-first slot resolver
  function resolveTargetSlot(item, manualSlot) {
    if (manualSlot && manualSlot !== 'auto') return manualSlot;
    let slotId = item.detectedSlot;
    if (!slotId) return null;
    if (slotId === 'ring1' || slotId === 'ring2') {
      if (!state.items.ring1) return 'ring1';
      if (!state.items.ring2) return 'ring2';
      // Both filled: if ring1 is a pinned/kept unique (e.g. Polcirkeln), default upgrades to ring2!
      if (state.pinnedSlots.ring1 || (state.items.ring1.uniqueInfo && state.level <= state.items.ring1.uniqueInfo.keepUntil)) {
        return 'ring2';
      }
      return 'ring1';
    }
    return slotId;
  }

  function applyEquipList(rawText, manualSlot, paidVal) {
    const items = PARSER.parseBatchItems(rawText, manualSlot === 'auto' ? null : manualSlot);
    if (items.length === 0) {
      showToast('Could not read item text — make sure you copied with Ctrl+C in PoE 2.');
      return false;
    }

    const autoSync = document.getElementById('chkAutoUpdateSheet').checked;
    const eff = COACH.computeEffectiveStats(state);

    if (pasteMode === 'compare' && items.length === 1) {
      const slotId = resolveTargetSlot(items[0], manualSlot);
      if (!slotId) {
        showToast('Pick a Slot from the dropdown to compare this item.');
        return false;
      }
      const cmp = COACH.compareCandidate(slotId, items[0], state, eff);
      renderCompareBox(slotId, items[0], cmp);
      return true;
    }

    pushUndoSnapshot();
    let equippedCount = 0;
    let lastDeltas = null;
    let autoBumpedNote = '';

    for (const item of items) {
      const slotId = resolveTargetSlot(item, items.length === 1 ? manualSlot : 'auto');
      if (!slotId) continue;

      const oldItem = state.items[slotId];

      // QoL: Auto-bump Char Lv & Act Stage when pasting higher-level gear (especially on a fresh Lv 1 sheet!)
      if (item.reqLevel > state.level) {
        state.level = item.reqLevel;
        state.stageId = COACH.stageIdForLevel(state.level);
        autoBumpedNote = ` (Auto-set Lv ${state.level})`;
      }

      // QoL: On Custom Build with no weapon equipped yet, auto-lock Weapon Type + weapon-smart weights from pasted weapon!
      if (slotId === 'weapon' && !oldItem && state.profileId === 'custom_blank') {
        const detectedCat = DATA.weaponTradeCategories[item.itemClass];
        if (detectedCat && detectedCat !== state.weaponCategory) {
          const wepMeta = COACH.getWeaponMeta(detectedCat);
          state.weaponCategory = detectedCat;
          if (wepMeta.isTwoHand) state.offhandCategory = 'none';
          else if (detectedCat === 'weapon.bow') state.offhandCategory = 'armour.quiver';
          else if (state.offhandCategory === 'none' || state.offhandCategory === 'armour.quiver') {
            state.offhandCategory = wepMeta.isCaster ? 'armour.focus' : 'armour.shield';
          }
          state.weights = COACH.buildCustomWeights(state.defenseType, state.damageStyle, state.flags, state.weaponCategory);
          autoBumpedNote += ` • Locked ${wepMeta.label}`;
        }
      }

      let summaryStr = '';
      if (autoSync && oldItem) {
        const cmp = COACH.compareCandidate(slotId, item, state, COACH.computeEffectiveStats(state));
        state.sheet = Object.assign({}, cmp.newSheet);
        lastDeltas = cmp.deltas;
        summaryStr = flashSheetDeltas(cmp.deltas).slice(0, 4).join(' • ');
      }

      state.items[slotId] = item;
      if (item.specialFlags && item.specialFlags.doublesAccuracy) state.flags.lycosidae = true;

      const slotMeta = DATA.slots.find(s => s.id === slotId);
      const itemCost = (items.length === 1 && paidVal > 0) ? paidVal : 0;
      if (itemCost > 0) {
        state.spentBySlot[slotId] = (state.spentBySlot[slotId] || 0) + itemCost;
        delete state.budgetOverrides[slotId];
      }

      state.history = state.history || [];
      state.history.unshift({
        slotShort: slotMeta ? slotMeta.short : slotId,
        label: oldItem ? `${oldItem.name} -> ${item.name}` : `Equipped ${item.name}`,
        cost: itemCost,
        summary: summaryStr
      });
      if (state.history.length > 12) state.history.pop();
      equippedCount++;
    }

    if (equippedCount === 0) {
      undoStack.pop();
      showToast('Could not detect slot — choose a Slot from the dropdown.');
      return false;
    }

    document.getElementById('smartPasteInput').value = '';
    document.getElementById('pasteCostPaid').value = '';
    document.getElementById('compareResultBox').classList.add('hidden');
    syncInputsFromState();
    renderAll();

    if (equippedCount > 1) {
      showToast(`Batch-equipped ${equippedCount} items${autoBumpedNote}! Click "Auto-Fill From Gear" to sync resists.`);
    } else {
      showToast(`Equipped ${items[0].name}${paidVal > 0 ? ` (${paidVal} ${currShort()} logged)` : ''}${autoBumpedNote}!`);
    }
    return true;
  }

  function handlePasteAction() {
    const raw = document.getElementById('smartPasteInput').value;
    if (!raw.trim()) {
      showToast('Paste a PoE 2 item first (Ctrl+C in-game).');
      return;
    }
    const manualSlot = document.getElementById('pasteTargetSlot').value;
    const paidVal = Number(document.getElementById('pasteCostPaid').value) || 0;
    applyEquipList(raw, manualSlot, paidVal);
  }

  function renderCompareBox(slotId, item, cmp) {
    const box = document.getElementById('compareResultBox');
    const slot = DATA.slots.find(s => s.id === slotId);
    const chips = [];
    const addChip = (label, v, suffix) => {
      if (!v) return;
      const cls = v > 0 ? 'delta-pos' : 'delta-neg';
      chips.push(`<span class="delta-chip ${cls}">${v > 0 ? '+' : ''}${v}${suffix || ''} ${label}</span>`);
    };

    addChip('DPS', cmp.deltas.totalDps);
    addChip('Life', cmp.deltas.life);
    addChip('ES', cmp.deltas.es);
    addChip('Spirit', cmp.deltas.spirit);
    addChip('Fire Res', cmp.deltas.fireRes, '%');
    addChip('Cold Res', cmp.deltas.coldRes, '%');
    addChip('Light Res', cmp.deltas.lightRes, '%');
    addChip('Chaos Res', cmp.deltas.chaosRes, '%');
    addChip(state.flags.lycosidae ? 'Doubled Acc' : 'Acc', cmp.deltas.effectiveAccuracy);
    addChip('MS', cmp.deltas.moveSpeed, '%');
    addChip('Evasion', cmp.deltas.evasion);
    addChip('Armour', cmp.deltas.armour);
    addChip('Flat Cold', Math.round(cmp.deltas.flatCold));
    addChip('Atk Speed', cmp.deltas.attackSpeed, '%');
    addChip('STR', cmp.deltas.str);
    addChip('DEX', cmp.deltas.dex);
    addChip('INT', cmp.deltas.int);

    const warnHtml = cmp.warnings.map(w => `<div class="compare-warn">WARNING: ${escapeHtml(w)}</div>`).join('');
    const verdictClass = cmp.verdict === 'UPGRADE' ? 'pill-KEEP' : cmp.verdict === 'DOWNGRADE' || cmp.verdict === 'CAUTION' ? 'pill-PRIORITY' : 'pill-OPTIONAL';

    box.innerHTML = `
      <div class="compare-verdict-row">
        <div>
          <strong>Comparing ${escapeHtml(item.name)}</strong> vs. current <strong>${escapeHtml(slot.short)}</strong>
        </div>
        <span class="pill ${verdictClass}">${cmp.verdict} (${cmp.scoreDelta >= 0 ? '+' : ''}${cmp.scoreDelta} score)</span>
      </div>
      ${warnHtml}
      <div class="compare-deltas">${chips.join('') || '<span class="mini-chip">No stat change detected</span>'}</div>
      <div class="panel-note" style="margin:0 0 8px;">
        Projected Sheet After Swap: <strong>${cmp.newSheet.life} Life</strong> •
        Fire <strong>${cmp.newSheet.fireRes}%</strong> / Cold <strong>${cmp.newSheet.coldRes}%</strong> / Light <strong>${cmp.newSheet.lightRes}%</strong> •
        Spirit <strong>${cmp.newSheet.spirit}</strong> •
        STR/DEX/INT <strong>${cmp.newSheet.str}/${cmp.newSheet.dex}/${cmp.newSheet.int}</strong>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <label class="inline-field"><span>Paid:</span><input id="cmpCostPaid" type="number" min="0" step="0.5" placeholder="0" class="tiny-input" /></label>
        <button id="btnEquipCompared" class="btn btn-xs btn-gold">Equip &amp; Update Sheet</button>
      </div>
    `;
    box.classList.remove('hidden');

    const btnEq = document.getElementById('btnEquipCompared');
    if (btnEq) {
      btnEq.addEventListener('click', () => {
        pushUndoSnapshot();
        const oldItem = state.items[slotId];
        state.sheet = Object.assign({}, cmp.newSheet);
        state.items[slotId] = item;
        if (item.specialFlags && item.specialFlags.doublesAccuracy) state.flags.lycosidae = true;
        const paidVal = Number(document.getElementById('cmpCostPaid').value) || 0;
        if (paidVal > 0) {
          state.spentBySlot[slotId] = (state.spentBySlot[slotId] || 0) + paidVal;
          delete state.budgetOverrides[slotId];
        }
        const summary = flashSheetDeltas(cmp.deltas).slice(0, 4).join(' • ');
        state.history = state.history || [];
        state.history.unshift({
          slotShort: slot.short,
          label: oldItem ? `${oldItem.name} -> ${item.name}` : `Equipped ${item.name}`,
          cost: paidVal,
          summary
        });
        document.getElementById('smartPasteInput').value = '';
        box.classList.add('hidden');
        syncInputsFromState();
        renderAll();
        showToast(`Equipped ${item.name} in ${slot.short} & synced live sheet!`);
      });
    }
  }

  function loadDemoCharacter() {
    pushUndoSnapshot();
    const sample = PROFILES.sampleCharacter;
    const prof = COACH.getProfile(sample.profileId);
    state = createDefaultState();
    state.profileId = sample.profileId;
    state.className = prof.className || 'Huntress';
    state.ascendancyId = prof.ascendancyId || 'Huntress1';
    state.weaponCategory = prof.weaponCategory || 'weapon.spear';
    state.offhandCategory = prof.offhandCategory || 'armour.shield';
    state.damageStyle = prof.damageStyle || 'cold_attack';
    state.level = sample.level;
    state.stageId = sample.stageId;
    state.totalBudget = sample.totalBudget;
    state.currency = sample.currency;
    state.targetSpirit = prof.targetSpirit;
    state.defenseType = prof.defenseType;
    state.flags = Object.assign({}, prof.flags);
    state.weights = Object.assign({}, prof.weights);
    state.sheet = Object.assign({}, sample.sheet);
    state.items = {};
    for (const [sid, rawTxt] of Object.entries(sample.items)) {
      state.items[sid] = PARSER.parseItem(rawTxt, sid);
    }
    syncInputsFromState();
    renderAll();
    showToast('Loaded Lv 42 Riptide Amazon demo! Start at the glowing #1 slot.');
  }

  function bindEvents() {
    // Collapsible Endgame & Filters drawer
    document.getElementById('btnToggleSettings').addEventListener('click', () => {
      const drawer = document.getElementById('advancedSettingsDrawer');
      const btn = document.getElementById('btnToggleSettings');
      const isHidden = drawer.classList.toggle('hidden');
      btn.setAttribute('aria-expanded', String(!isHidden));
      btn.innerHTML = isHidden
        ? 'Endgame &amp; Filters <span id="endgameFilterBadge" class="badge-dot hidden"></span> &#9662;'
        : 'Endgame &amp; Filters <span id="endgameFilterBadge" class="badge-dot hidden"></span> &#9652;';
      updateEndgameBadge();
    });

    // Global Instant Ctrl+V Anywhere on Page
    document.addEventListener('paste', (e) => {
      const instantOn = document.getElementById('chkGlobalPaste').checked;
      if (!instantOn) return;
      // Do not hijack paste when user is inside PoB modal or regular inputs/textareas (except smartPasteInput when empty!)
      const active = document.activeElement;
      const pobModalOpen = !document.getElementById('pobModal').classList.contains('hidden');
      if (pobModalOpen) return;
      if (active && (active.tagName === 'INPUT' || (active.tagName === 'TEXTAREA' && active.id !== 'smartPasteInput'))) return;

      const text = (e.clipboardData || window.clipboardData).getData('text');
      if (!text || !/Item Class:|Rarity:/i.test(text)) return;

      e.preventDefault();
      const manualSlot = document.getElementById('pasteTargetSlot').value;
      const paidVal = Number(document.getElementById('pasteCostPaid').value) || 0;
      applyEquipList(text, manualSlot, paidVal);
    });

    // 1-Click Auto-Fill Sheet From Pasted Gear + Act
    document.getElementById('btnEstimateSheet').addEventListener('click', () => {
      pushUndoSnapshot();
      const bonusRes = Number(document.getElementById('inputBonusRes').value) || 0;
      state.bonusRes = bonusRes;
      state.sheet = COACH.estimateSheetFromGear(state, bonusRes);
      syncInputsFromState();
      renderAll();
      showToast('Auto-calculated Resists, Spirit & rough Life from your pasted gear + Act penalty!');
    });

    // 1-Click Undo
    document.getElementById('btnUndoLast').addEventListener('click', () => {
      if (undoStack.length === 0) return;
      state = JSON.parse(undoStack.pop());
      syncInputsFromState();
      renderAll();
      showToast('Undid last swap!');
    });

    // PoB 2 Import Modal
    const closePob = () => {
      document.getElementById('pobModal').classList.add('hidden');
      document.getElementById('pobErrorMsg').classList.add('hidden');
    };
    document.getElementById('btnOpenPobModal').addEventListener('click', () => {
      document.getElementById('pobModal').classList.remove('hidden');
      document.getElementById('inputPobCode').focus();
    });
    document.getElementById('btnClosePobModal').addEventListener('click', closePob);
    document.getElementById('btnCancelPobModal').addEventListener('click', closePob);
    document.getElementById('pobModal').addEventListener('click', (e) => { if (e.target.id === 'pobModal') closePob(); });

    document.getElementById('btnRunPobImport').addEventListener('click', async () => {
      const code = document.getElementById('inputPobCode').value;
      const errBox = document.getElementById('pobErrorMsg');
      errBox.classList.add('hidden');
      try {
        const res = await PARSER.parsePoBCode(code);
        pushUndoSnapshot();
        const prof = COACH.getProfile(res.profileId);
        state.profileId = prof.id;
        state.className = prof.className || state.className;
        state.ascendancyId = prof.ascendancyId || state.ascendancyId;
        state.level = res.level;
        state.stageId = res.level >= 78 ? 'maps_endgame' : res.level >= 65 ? 'maps_early' : res.level >= 53 ? 'act5' : res.level >= 42 ? 'act4' : 'act3';
        state.defenseType = prof.defenseType;
        state.damageStyle = prof.damageStyle || 'phys_attack';
        state.weaponCategory = (res.items.weapon && DATA.weaponTradeCategories[res.items.weapon.itemClass]) || prof.weaponCategory;
        const importedWepMeta = COACH.getWeaponMeta(state.weaponCategory);
        state.offhandCategory = (res.items.offhand && DATA.offhandTradeCategories[res.items.offhand.itemClass])
          || (importedWepMeta.isTwoHand ? 'none' : prof.offhandCategory);
        state.targetSpirit = prof.targetSpirit;
        state.weights = Object.assign({}, prof.weights);
        state.flags = Object.assign({}, prof.flags);
        state.items = res.items;
        for (const it of Object.values(res.items)) {
          if (it.specialFlags && it.specialFlags.doublesAccuracy) state.flags.lycosidae = true;
        }
        state.sheet = COACH.estimateSheetFromGear(state, state.bonusRes || 20);
        // If PoB XML included calculated Life/Resists, prefer them!
        if (res.playerStats.Life > 0) state.sheet.life = Math.round(res.playerStats.Life);
        if (res.playerStats.EnergyShield > 0) state.sheet.es = Math.round(res.playerStats.EnergyShield);
        if (!isNaN(res.playerStats.FireResist)) state.sheet.fireRes = Math.round(res.playerStats.FireResist);
        if (!isNaN(res.playerStats.ColdResist)) state.sheet.coldRes = Math.round(res.playerStats.ColdResist);
        if (!isNaN(res.playerStats.LightningResist)) state.sheet.lightRes = Math.round(res.playerStats.LightningResist);
        if (!isNaN(res.playerStats.ChaosResist)) state.sheet.chaosRes = Math.round(res.playerStats.ChaosResist);

        document.getElementById('inputPobCode').value = '';
        closePob();
        syncInputsFromState();
        renderAll();
        showToast(`Imported PoB 2 (${res.ascendName}, Lv ${res.level}, ${Object.keys(res.items).length} gear slots)!`);
      } catch (err) {
        errBox.textContent = err.message || 'Failed to decode PoB 2 code.';
        errBox.classList.remove('hidden');
      }
    });

    document.getElementById('selectProfile').addEventListener('change', (e) => {
      const p = COACH.getProfile(e.target.value);
      state.profileId = p.id;
      state.className = p.className || 'Duelist';
      state.ascendancyId = p.ascendancyId || 'Duelist2';
      state.weaponCategory = p.weaponCategory || 'weapon.onesword';
      state.offhandCategory = p.offhandCategory || 'armour.shield';
      state.defenseType = p.defenseType || 'any';
      state.damageStyle = p.damageStyle || 'phys_attack';
      state.targetSpirit = p.targetSpirit;
      state.flags = Object.assign({}, p.flags);
      state.weights = Object.assign({}, p.weights);
      syncInputsFromState();
      renderAll();
      showToast(`Loaded profile: ${p.name}`);
    });

    document.getElementById('selectClass').addEventListener('change', (e) => {
      const cls = DATA.classes.find(c => c.id === e.target.value) || DATA.classes[0];
      state.className = cls.id;
      state.ascendancyId = cls.ascendancies[0].id;
      state.weaponCategory = cls.defaultWeapon;
      state.offhandCategory = cls.defaultOffhand;
      state.defenseType = cls.defaultDefense;
      state.damageStyle = cls.defaultDamage;
      state.profileId = 'custom_blank';
      state.flags = { lycosidae: false, beastialSkin: false, ci: false };
      state.weights = COACH.buildCustomWeights(state.defenseType, state.damageStyle, state.flags, state.weaponCategory);
      syncInputsFromState();
      renderAll();
      showToast(`Set ${cls.name} (${cls.ascendancies[0].name}) — ${COACH.getWeaponMeta(state.weaponCategory).label}`);
    });

    document.getElementById('selectAscendancy').addEventListener('change', (e) => {
      state.ascendancyId = e.target.value;
      const curProf = COACH.getProfile(state.profileId);
      if (curProf.ascendancyId !== state.ascendancyId) state.profileId = 'custom_blank';
      syncInputsFromState();
      renderAll();
    });

    document.getElementById('selectWeapon').addEventListener('change', (e) => {
      const wepId = e.target.value;
      const wepMeta = COACH.getWeaponMeta(wepId);
      state.weaponCategory = wepId;
      if (wepMeta.isTwoHand) {
        state.offhandCategory = 'none';
      } else if (wepId === 'weapon.bow') {
        state.offhandCategory = 'armour.quiver';
      } else if (state.offhandCategory === 'none' || state.offhandCategory === 'armour.quiver') {
        state.offhandCategory = wepMeta.isCaster ? 'armour.focus' : 'armour.shield';
      }
      const isSpellStyle = ['ele_spell', 'chaos_spell', 'minion_spirit'].includes(state.damageStyle);
      if (wepMeta.isCaster && !isSpellStyle) {
        state.damageStyle = wepId === 'weapon.sceptre' ? 'minion_spirit' : 'ele_spell';
      } else if (!wepMeta.isCaster && isSpellStyle) {
        state.damageStyle = 'phys_attack';
      }
      const curProf = COACH.getProfile(state.profileId);
      if (curProf.weaponCategory !== wepId) state.profileId = 'custom_blank';
      // Always rebuild weights cleanly for the newly selected weapon class (+Melee vs +Projectile vs +Spell, Crit, Leech, Skill Speed!)
      state.weights = COACH.buildCustomWeights(state.defenseType, state.damageStyle, state.flags, state.weaponCategory);
      syncInputsFromState();
      renderAll();
      showToast(`Locked ${wepMeta.label} & shifted stat weights automatically!`);
    });

    document.getElementById('selectOffhand').addEventListener('change', (e) => {
      state.offhandCategory = e.target.value;
      const curProf = COACH.getProfile(state.profileId);
      if (curProf.offhandCategory !== state.offhandCategory) state.profileId = 'custom_blank';
      syncInputsFromState();
      renderAll();
    });

    document.getElementById('selectDefense').addEventListener('change', (e) => {
      state.defenseType = e.target.value;
      if (state.profileId === 'custom_blank') {
        state.weights = COACH.buildCustomWeights(state.defenseType, state.damageStyle, state.flags, state.weaponCategory);
      } else {
        const esActive = ['es', 'ev_es', 'ar_es'].includes(state.defenseType) || state.flags.ci;
        state.weights.esLocal = esActive ? (state.flags.ci ? 2.2 : 1.6) : 0;
        state.weights.esGlobal = esActive ? (state.flags.ci ? 2.4 : 1.6) : 0;
      }
      renderAll();
    });

    document.getElementById('selectDamageStyle').addEventListener('change', (e) => {
      state.damageStyle = e.target.value;
      state.profileId = 'custom_blank';
      state.weights = COACH.buildCustomWeights(state.defenseType, state.damageStyle, state.flags, state.weaponCategory);
      syncInputsFromState();
      renderAll();
      showToast(`Rebuilt stat weights for ${COACH.getDamageStyle(state.damageStyle).label}`);
    });

    document.getElementById('selectWeaponFocus').addEventListener('change', (e) => { state.weaponFocus = e.target.value; renderAll(); });
    document.getElementById('selectBeatEquipped').addEventListener('change', (e) => { state.beatEquippedPct = Number(e.target.value) || 0; renderAll(); });
    document.getElementById('selectOpenAffix').addEventListener('change', (e) => { state.openAffix = e.target.value; renderAll(); });
    document.getElementById('selectMinSkillLevel').addEventListener('change', (e) => { state.minSkillLevel = Number(e.target.value) || 0; renderAll(); });
    document.getElementById('inputMinIlvl').addEventListener('change', (e) => { state.minIlvl = Math.max(0, Math.min(100, Number(e.target.value) || 0)); renderAll(); });
    document.getElementById('selectOvercapRes').addEventListener('change', (e) => { state.overcapEleRes = Number(e.target.value) || 0; renderAll(); });
    document.getElementById('selectTargetChaos').addEventListener('change', (e) => { state.targetChaosRes = Number(e.target.value) || 0; renderAll(); });
    document.getElementById('flagUncorrupted').addEventListener('change', (e) => { state.uncorruptedOnly = e.target.checked; renderAll(); });
    document.getElementById('flagEndgameRunes').addEventListener('change', (e) => { state.endgameRunes = e.target.checked; renderAll(); });

    document.getElementById('selectLeague').addEventListener('change', (e) => { state.league = e.target.value; renderAll(); });
    document.getElementById('selectStage').addEventListener('change', (e) => { state.stageId = e.target.value; renderAll(); });
    document.getElementById('inputLevel').addEventListener('change', (e) => {
      state.level = Math.max(1, Math.min(100, Number(e.target.value) || 1));
      state.stageId = COACH.stageIdForLevel(state.level);
      document.getElementById('selectStage').value = state.stageId;
      renderAll();
    });
    document.getElementById('inputBudget').addEventListener('change', (e) => { state.totalBudget = Math.max(0, Number(e.target.value) || 0); state.budgetOverrides = {}; renderAll(); });
    document.getElementById('selectCurrency').addEventListener('change', (e) => { state.currency = e.target.value; state.budgetOverrides = {}; renderAll(); });
    document.getElementById('inputTargetSpirit').addEventListener('change', (e) => { state.targetSpirit = Math.max(0, Number(e.target.value) || 0); renderAll(); });
    document.getElementById('inputBonusRes').addEventListener('change', (e) => { state.bonusRes = Number(e.target.value) || 0; saveState(); });

    document.getElementById('flagLycosidae').addEventListener('change', (e) => { state.flags.lycosidae = e.target.checked; renderAll(); });
    document.getElementById('flagBeastial').addEventListener('change', (e) => { state.flags.beastialSkin = e.target.checked; renderAll(); });
    document.getElementById('flagCI').addEventListener('change', (e) => {
      state.flags.ci = e.target.checked;
      if (state.flags.ci) {
        state.defenseType = 'es';
        state.weights = COACH.buildCustomWeights('es', state.damageStyle, state.flags, state.weaponCategory);
        syncInputsFromState();
      }
      renderAll();
    });
    document.getElementById('flagInstantBuyout').addEventListener('change', (e) => { state.instantBuyoutOnly = e.target.checked; renderAll(); });

    const bindSheet = (elId, key) => {
      document.getElementById(elId).addEventListener('change', (e) => {
        state.sheet[key] = Number(e.target.value) || 0;
        renderAll();
      });
    };
    bindSheet('sheetLife', 'life');
    bindSheet('sheetEs', 'es');
    bindSheet('sheetSpirit', 'spirit');
    bindSheet('sheetFire', 'fireRes');
    bindSheet('sheetCold', 'coldRes');
    bindSheet('sheetLight', 'lightRes');
    bindSheet('sheetChaos', 'chaosRes');
    bindSheet('sheetStr', 'str');
    bindSheet('sheetDex', 'dex');
    bindSheet('sheetInt', 'int');

    document.getElementById('tabEquipMode').addEventListener('click', () => {
      pasteMode = 'equip';
      document.getElementById('tabEquipMode').classList.add('active');
      document.getElementById('tabCompareMode').classList.remove('active');
      document.getElementById('btnPasteApply').textContent = 'Equip Item(s)';
      document.getElementById('wrapCostPaid').classList.remove('hidden');
      document.getElementById('wrapSyncSheet').classList.remove('hidden');
      document.getElementById('compareResultBox').classList.add('hidden');
    });

    document.getElementById('tabCompareMode').addEventListener('click', () => {
      pasteMode = 'compare';
      document.getElementById('tabCompareMode').classList.add('active');
      document.getElementById('tabEquipMode').classList.remove('active');
      document.getElementById('btnPasteApply').textContent = 'Compare vs Equipped';
      document.getElementById('wrapCostPaid').classList.add('hidden');
      document.getElementById('wrapSyncSheet').classList.add('hidden');
    });

    document.getElementById('btnPasteApply').addEventListener('click', handlePasteAction);
    document.getElementById('btnPasteClear').addEventListener('click', () => {
      document.getElementById('smartPasteInput').value = '';
      document.getElementById('compareResultBox').classList.add('hidden');
    });

    document.getElementById('btnLoadDemo').addEventListener('click', loadDemoCharacter);
    document.getElementById('btnResetAll').addEventListener('click', () => {
      pushUndoSnapshot();
      state = createDefaultState();
      syncInputsFromState();
      renderAll();
      showToast('Cleared all gear and reset Coach.');
    });

    document.getElementById('inputWeightSearch').addEventListener('input', (e) => {
      weightSearchQuery = e.target.value || '';
      renderWeightsEditor();
    });

    document.getElementById('btnExportWeights').addEventListener('click', () => {
      const payload = {
        v: '1.3',
        className: state.className,
        ascendancyId: state.ascendancyId,
        weaponCategory: state.weaponCategory,
        offhandCategory: state.offhandCategory,
        defenseType: state.defenseType,
        damageStyle: state.damageStyle,
        weaponFocus: state.weaponFocus,
        beatEquippedPct: state.beatEquippedPct,
        openAffix: state.openAffix,
        minSkillLevel: state.minSkillLevel,
        minIlvl: state.minIlvl,
        overcapEleRes: state.overcapEleRes,
        targetChaosRes: state.targetChaosRes,
        uncorruptedOnly: state.uncorruptedOnly,
        endgameRunes: state.endgameRunes,
        targetSpirit: state.targetSpirit,
        flags: state.flags,
        weights: state.weights,
        slotWeightOverrides: state.slotWeightOverrides || {}
      };
      const code = 'POE2GC:' + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
      if (navigator.clipboard) {
        navigator.clipboard.writeText(code);
        showToast('Copied shareable Build & Weight Preset code!');
      } else {
        window.prompt('Copy your Build & Weight Preset code:', code);
      }
    });

    document.getElementById('btnImportWeights').addEventListener('click', () => {
      const raw = window.prompt('Paste a shared POE2GC:... Build & Weight Preset code:');
      if (!raw || !raw.trim()) return;
      try {
        const cleaned = raw.trim().replace(/^POE2GC:/i, '');
        const payload = JSON.parse(decodeURIComponent(escape(atob(cleaned))));
        pushUndoSnapshot();
        state.profileId = 'custom_blank';
        if (payload.className) state.className = payload.className;
        if (payload.ascendancyId) state.ascendancyId = payload.ascendancyId;
        if (payload.weaponCategory) state.weaponCategory = payload.weaponCategory;
        if (payload.offhandCategory) state.offhandCategory = payload.offhandCategory;
        if (payload.defenseType) state.defenseType = payload.defenseType;
        if (payload.damageStyle) state.damageStyle = payload.damageStyle;
        if (payload.weaponFocus) state.weaponFocus = payload.weaponFocus;
        if (payload.beatEquippedPct !== undefined) state.beatEquippedPct = payload.beatEquippedPct;
        if (payload.openAffix) state.openAffix = payload.openAffix;
        if (payload.minSkillLevel !== undefined) state.minSkillLevel = payload.minSkillLevel;
        if (payload.minIlvl !== undefined) state.minIlvl = payload.minIlvl;
        if (payload.overcapEleRes !== undefined) state.overcapEleRes = payload.overcapEleRes;
        if (payload.targetChaosRes !== undefined) state.targetChaosRes = payload.targetChaosRes;
        if (payload.uncorruptedOnly !== undefined) state.uncorruptedOnly = !!payload.uncorruptedOnly;
        if (payload.endgameRunes !== undefined) state.endgameRunes = !!payload.endgameRunes;
        if (payload.targetSpirit !== undefined) state.targetSpirit = payload.targetSpirit;
        if (payload.flags) state.flags = Object.assign({}, payload.flags);
        if (payload.weights) state.weights = Object.assign({}, payload.weights);
        state.slotWeightOverrides = payload.slotWeightOverrides ? Object.assign({}, payload.slotWeightOverrides) : {};
        syncInputsFromState();
        renderAll();
        showToast(`Imported shared weights (${state.className} — ${COACH.getWeaponMeta(state.weaponCategory).label})!`);
      } catch (err) {
        showToast('Invalid preset code — make sure you copied the full POE2GC:... string.');
      }
    });

    document.getElementById('btnResetWeights').addEventListener('click', () => {
      if (state.profileId === 'custom_blank') {
        state.weights = COACH.buildCustomWeights(state.defenseType, state.damageStyle, state.flags, state.weaponCategory);
      } else {
        const p = COACH.getProfile(state.profileId);
        state.weights = Object.assign({}, p.weights);
      }
      state.slotWeightOverrides = {};
      renderAll();
      showToast('Weights & per-slot overrides reset to build defaults.');
    });

    document.getElementById('btnResetSlotOverrides').addEventListener('click', () => {
      if (!currentModalSlotId) return;
      if (state.slotWeightOverrides && state.slotWeightOverrides[currentModalSlotId]) {
        delete state.slotWeightOverrides[currentModalSlotId];
      }
      renderAll();
      const freshEff = COACH.computeEffectiveStats(state);
      const freshEvals = {};
      for (const s of DATA.slots) freshEvals[s.id] = COACH.evaluateSlot(s, state, freshEff);
      const freshBudget = COACH.allocateBudget(state, freshEvals);
      openWeightInspector(currentModalSlotId, freshEff, freshBudget);
      showToast(`Reset per-slot overrides for ${currentModalSlotId.toUpperCase()}.`);
    });

    document.querySelectorAll('.w-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.w-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeWeightTab = tab.getAttribute('data-group');
        renderWeightsEditor();
      });
    });

    document.getElementById('inputBuildFile').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = PARSER.parseBuildFile(reader.result);
        if (!res) { showToast('Invalid .build file.'); return; }
        pushUndoSnapshot();
        const p = COACH.getProfile(res.profileId);
        state.profileId = p.id;
        state.className = p.className || 'Duelist';
        state.ascendancyId = p.ascendancyId || 'Duelist2';
        state.weaponCategory = p.weaponCategory || 'weapon.onesword';
        state.offhandCategory = p.offhandCategory || 'armour.shield';
        state.defenseType = p.defenseType || 'any';
        state.damageStyle = p.damageStyle || 'phys_attack';
        state.targetSpirit = p.targetSpirit;
        state.weights = Object.assign({}, p.weights);
        state.flags = Object.assign({}, p.flags, res.flags);
        syncInputsFromState();
        renderAll();
        showToast(`Imported .build (${res.name}) -> ${p.name}!`);
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btnCloseModal').addEventListener('click', () => {
      document.getElementById('weightModal').classList.add('hidden');
    });
    document.getElementById('weightModal').addEventListener('click', (e) => {
      if (e.target.id === 'weightModal') document.getElementById('weightModal').classList.add('hidden');
    });
    document.getElementById('btnCopyTradeUrl').addEventListener('click', () => {
      if (navigator.clipboard && currentModalUrl) {
        navigator.clipboard.writeText(currentModalUrl);
        showToast('Copied 1-click PoE 2 Trade URL!');
      }
    });
  }

  initSelects();
  syncInputsFromState();
  bindEvents();
  renderAll();
})();
