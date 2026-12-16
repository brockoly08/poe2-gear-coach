// PoE 2 1.0 Gear Upgrade Coach — Interactive UI Controller & LocalStorage Persistence

(function () {
  const DATA = window.POE2_GEAR_DATA;
  const PROFILES = window.POE2_GEAR_PROFILES;
  const PARSER = window.POE2_GEAR_PARSER;
  const COACH = window.POE2_GEAR_COACH;
  const STORAGE_KEY = 'poe2_gear_coach_state_v1';

  let pasteMode = 'equip'; // 'equip' | 'compare'
  let activeWeightTab = 'all';
  let currentModalUrl = '';

  function createDefaultState() {
    const p = PROFILES.archetypes[0];
    return {
      profileId: p.id,
      league: DATA.defaultLeague,
      stageId: 'act4',
      level: 42,
      totalBudget: 15,
      currency: 'exalted',
      targetSpirit: p.targetSpirit,
      defenseType: p.defenseType,
      instantBuyoutOnly: false,
      flags: Object.assign({}, p.flags),
      weights: Object.assign({}, p.weights),
      sheet: {
        life: 850, es: 0, spirit: 60,
        fireRes: 40, coldRes: 40, lightRes: 40, chaosRes: 0,
        str: 40, dex: 80, int: 40
      },
      items: {},        // slotId -> parsed item object
      pinnedSlots: {},  // slotId -> boolean
      spentBySlot: {},  // slotId -> number
      budgetOverrides: {}, // slotId -> number
      requireSpiritBySlot: {} // slotId -> boolean
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(createDefaultState(), parsed);
    } catch (e) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.add('hidden'), 3200);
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

  // Populate static dropdowns
  function initSelects() {
    const selProf = document.getElementById('selectProfile');
    selProf.innerHTML = PROFILES.archetypes.map(p =>
      `<option value="${p.id}">${escapeHtml(p.name)}</option>`
    ).join('');

    const selLeague = document.getElementById('selectLeague');
    selLeague.innerHTML = DATA.leagues.map(l =>
      `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`
    ).join('');

    const selStage = document.getElementById('selectStage');
    selStage.innerHTML = DATA.stages.map(s =>
      `<option value="${s.id}">${escapeHtml(s.label)} (${s.penalty}% Res)</option>`
    ).join('');
  }

  function syncInputsFromState() {
    document.getElementById('selectProfile').value = state.profileId;
    document.getElementById('selectLeague').value = state.league;
    document.getElementById('selectStage').value = state.stageId;
    document.getElementById('inputLevel').value = state.level;
    document.getElementById('inputBudget').value = state.totalBudget;
    document.getElementById('selectCurrency').value = state.currency;
    document.getElementById('inputTargetSpirit').value = state.targetSpirit;
    document.getElementById('selectDefense').value = state.defenseType;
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
    renderWeightsEditor();
  }

  function setHint(id, text, cls) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = 'stat-hint ' + cls;
  }

  function renderSheetHints(eff) {
    document.getElementById('stagePenaltyTag').textContent =
      `${eff.stage.label} Penalty: ${eff.stage.penalty}% Ele Res`;

    if (state.flags.ci) {
      setHint('gapLife', 'CI Active', 'hint-ok');
    } else if (eff.gaps.life > 0) {
      setHint('gapLife', `Need +${eff.gaps.life}`, eff.gaps.life >= 250 ? 'hint-bad' : 'hint-warn');
    } else {
      setHint('gapLife', 'Healthy', 'hint-ok');
    }

    if (eff.gaps.es > 0) setHint('gapEs', `Need +${eff.gaps.es}`, 'hint-warn');
    else setHint('gapEs', state.defenseType === 'es' ? 'Solid' : '-', 'hint-ok');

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
    if (it.stats.attackSpeed > 0) chips.push(`<span class="mini-chip">+${it.stats.attackSpeed}% AS</span>`);
    if (it.stats.meleeSkills > 0) chips.push(`<span class="mini-chip">+${it.stats.meleeSkills} Melee</span>`);
    if (it.charmSlots > 0) chips.push(`<span class="mini-chip">${it.charmSlots} Charms</span>`);
    if (it.openPrefixes !== null && (it.openPrefixes > 0 || it.openSuffixes > 0)) {
      chips.push(`<span class="mini-chip">${it.openPrefixes}P/${it.openSuffixes}S open</span>`);
    }
    if (slot.maxSockets > 0) {
      const filled = Math.max(0, (it.socketsTotal || 0) - (it.socketsEmpty || 0));
      const freeCap = Math.max(0, slot.maxSockets - filled);
      if (freeCap > 0) chips.push(`<span class="mini-chip chip-sock">${freeCap} free rune slot${freeCap > 1 ? 's' : ''}</span>`);
    }
    return chips.join('');
  }

  function renderPaperDoll(eff, evaluations, budgetAlloc) {
    const grid = document.getElementById('paperDollGrid');
    const unit = currShort();
    let pastedCount = 0;

    grid.innerHTML = DATA.slots.map(slot => {
      const it = state.items[slot.id];
      if (it) pastedCount++;
      const ev = evaluations[slot.id];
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
        : `<div class="slot-item-name rarity-Empty">Not pasted yet</div>`;

      const spiritToggleHtml = (['chest', 'amulet'].includes(slot.id) && eff.gaps.spirit > 0)
        ? `<label class="toggle-chip compact-chip" title="Require +Spirit as a hard AND filter on this slot's Trade link">
             <input type="checkbox" data-spirit-slot="${slot.id}" ${reqSpirit ? 'checked' : ''} />
             <span>Req +${Math.min(35, eff.gaps.spirit)} Spirit</span>
           </label>`
        : '';

      return `
        <div class="slot-card status-${ev.status}">
          <div class="slot-top">
            <div class="slot-title-wrap">
              <span class="slot-label">${escapeHtml(slot.label)}${spent > 0 ? ` • Paid ${spent} ${unit}` : ''}</span>
              ${nameHtml}
            </div>
            <span class="pill pill-${ev.status}">${ev.status}${ev.status !== 'KEEP' && ev.status !== 'EMPTY' ? ` (${ev.severity})` : ''}</span>
          </div>
          <div class="slot-stats-chips">${formatItemChips(slot, it, eff)}</div>
          <p class="slot-reason">${escapeHtml(ev.reasons[0] || '')}</p>
          <div class="slot-budget-row">
            <div class="budget-stepper" title="Adjust max price for this slot's 1-click Trade search">
              <button class="btn btn-xs btn-ghost" data-nudge="${slot.id}" data-delta="-1">-1</button>
              <span class="stepper-val">${effectiveSearchPrice} ${unit}</span>
              <button class="btn btn-xs btn-ghost" data-nudge="${slot.id}" data-delta="1">+1</button>
              <button class="btn btn-xs btn-ghost" data-nudge="${slot.id}" data-delta="5">+5</button>
            </div>
            <div class="slot-actions">
              ${spiritToggleHtml}
              <button class="btn btn-xs btn-ghost" data-inspect="${slot.id}" title="View exact Weighted Sum stats &amp; weights">Weights</button>
              <button class="btn btn-xs ${isPinned ? 'btn-gold' : 'btn-ghost'}" data-pin="${slot.id}" title="Pin as KEEP (allocates 0 budget)">${isPinned ? 'Pinned' : 'Keep'}</button>
              ${it ? `<button class="btn btn-xs btn-danger-ghost" data-clear-slot="${slot.id}" title="Remove item from this slot">&times;</button>` : ''}
              <a class="btn btn-xs btn-gold" href="${trade.url}" target="_blank" rel="noopener">Trade &#8599;</a>
            </div>
          </div>
        </div>
      `;
    }).join('');

    document.getElementById('gearSummaryBadge').textContent = `${pastedCount} / 10 slots pasted`;

    // Bind dynamic card actions
    grid.querySelectorAll('[data-nudge]').forEach(btn => {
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

    grid.querySelectorAll('[data-pin]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-pin');
        state.pinnedSlots[sid] = !state.pinnedSlots[sid];
        if (state.pinnedSlots[sid]) delete state.budgetOverrides[sid];
        renderAll();
      });
    });

    grid.querySelectorAll('[data-spirit-slot]').forEach(chk => {
      chk.addEventListener('change', () => {
        const sid = chk.getAttribute('data-spirit-slot');
        state.requireSpiritBySlot[sid] = chk.checked;
        renderAll();
      });
    });

    grid.querySelectorAll('[data-inspect]').forEach(btn => {
      btn.addEventListener('click', () => {
        openWeightInspector(btn.getAttribute('data-inspect'), eff, budgetAlloc);
      });
    });

    grid.querySelectorAll('[data-clear-slot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-clear-slot');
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
      list.innerHTML = `<div class="panel-note">No urgent upgrade bottlenecks detected! Paste items on the left or save your Exalts for your next level breakpoint.</div>`;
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

  function renderRuneSolver(plan, eff) {
    const pill = document.getElementById('runeSocketsPill');
    const box = document.getElementById('runeSolverContent');
    pill.textContent = `${plan.totalSocketsAvailable} armor socket${plan.totalSocketsAvailable === 1 ? '' : 's'} free`;

    const parts = [];
    if (plan.totalSocketsAvailable === 0 && !plan.weaponAdvice) {
      parts.push(`<div class="panel-note">Paste your equipped armor/weapon to calculate free 0-Exalt Rune upgrades.</div>`);
    } else {
      if (plan.armorAssignments.length > 0) {
        parts.push(`<div class="panel-note" style="margin:0;">Available across your armor (${plan.artificersNeeded > 0 ? `needs ${plan.artificersNeeded} Artificer's Orb${plan.artificersNeeded > 1 ? 's' : ''}` : 'all sockets ready!'}):</div>`);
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

  function renderWeightsEditor() {
    const grid = document.getElementById('weightsEditorGrid');
    const entries = Object.entries(DATA.stats).filter(([k, m]) =>
      activeWeightTab === 'all' || m.group === activeWeightTab
    );

    grid.innerHTML = entries.map(([key, meta]) => {
      const val = state.weights[key] !== undefined ? state.weights[key] : 0;
      return `
        <div class="weight-row" title="${escapeHtml(meta.label)} (${meta.id})">
          <span>${escapeHtml(meta.short)}</span>
          <input type="number" step="0.1" min="0" max="100" value="${val}" data-weight-key="${key}" />
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-weight-key]').forEach(inp => {
      inp.addEventListener('change', () => {
        const k = inp.getAttribute('data-weight-key');
        const v = Math.max(0, Number(inp.value) || 0);
        state.weights[k] = v;
        renderAll();
      });
    });
  }

  function openWeightInspector(slotId, eff, budgetAlloc) {
    const slot = DATA.slots.find(s => s.id === slotId);
    const price = budgetAlloc.bySlot[slotId] || budgetAlloc.fallbackBrowse;
    const reqSpirit = !!(state.requireSpiritBySlot && state.requireSpiritBySlot[slotId]);
    const trade = COACH.buildTradeUrl(slotId, state, eff, budgetAlloc, { priceOverride: price, requireSpirit: reqSpirit });
    currentModalUrl = trade.url;

    document.getElementById('modalTitle').textContent = `${slot.label} — Live Trade Search Breakdown`;
    document.getElementById('modalTradeLink').href = trade.url;

    let html = `<p style="margin-top:0;color:var(--text-muted)">Max Level: <strong>${state.level}</strong> • Max Price: <strong>${trade.maxPrice} ${currShort()}</strong> • Mode: <strong>${trade.mode}</strong></p>`;
    if (trade.notes && trade.notes.length > 0) {
      html += `<ul style="margin:6px 0 12px 18px;padding:0;color:#fde68a;">` +
        trade.notes.map(n => `<li>${escapeHtml(n)}</li>`).join('') + `</ul>`;
    }

    const wEntries = Object.entries(trade.weightsUsed || {}).sort((a, b) => b[1] - a[1]);
    if (wEntries.length > 0) {
      html += `<table class="weight-table"><thead><tr><th>Stat (Rollable on ${escapeHtml(slot.short)})</th><th>Weight</th><th>Trade API ID</th></tr></thead><tbody>`;
      for (const [k, w] of wEntries) {
        const meta = DATA.stats[k];
        html += `<tr><td>${escapeHtml(meta.label)}</td><td style="color:var(--gold);font-weight:700">${w}</td><td style="font-family:monospace;font-size:11px;color:#94a3b8">${meta.id}</td></tr>`;
      }
      html += `</tbody></table>`;
    }

    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('weightModal').classList.remove('hidden');
  }

  function handlePasteAction() {
    const raw = document.getElementById('smartPasteInput').value;
    if (!raw.trim()) {
      showToast('Paste a PoE 2 item first (Ctrl+C in-game).');
      return;
    }

    const manualSlot = document.getElementById('pasteTargetSlot').value;
    const item = PARSER.parseItem(raw, manualSlot === 'auto' ? null : manualSlot);
    if (!item || !item.name) {
      showToast('Could not read item text — make sure you copied with Ctrl+C in PoE 2.');
      return;
    }

    let slotId = manualSlot !== 'auto' ? manualSlot : item.detectedSlot;
    if (!slotId) {
      showToast('Could not auto-detect slot — please pick a Slot from the dropdown.');
      return;
    }
    // If ring auto-detected and ring1 is empty while ring2 is filled, prefer empty slot; otherwise default ring2
    if (manualSlot === 'auto' && slotId === 'ring2' && !state.items.ring1 && state.items.ring2) {
      slotId = 'ring1';
    }

    const eff = COACH.computeEffectiveStats(state);

    if (pasteMode === 'compare') {
      const cmp = COACH.compareCandidate(slotId, item, state, eff);
      renderCompareBox(slotId, item, cmp);
      return;
    }

    // Equip mode
    const autoSync = document.getElementById('chkAutoUpdateSheet').checked;
    const oldItem = state.items[slotId];
    if (autoSync && oldItem) {
      const cmp = COACH.compareCandidate(slotId, item, state, eff);
      state.sheet = Object.assign({}, cmp.newSheet);
    }

    state.items[slotId] = item;
    if (item.specialFlags && item.specialFlags.doublesAccuracy) state.flags.lycosidae = true;

    const paidVal = Number(document.getElementById('pasteCostPaid').value) || 0;
    if (paidVal > 0) {
      state.spentBySlot[slotId] = (state.spentBySlot[slotId] || 0) + paidVal;
      delete state.budgetOverrides[slotId];
    }

    document.getElementById('smartPasteInput').value = '';
    document.getElementById('pasteCostPaid').value = '';
    document.getElementById('compareResultBox').classList.add('hidden');

    syncInputsFromState();
    renderAll();
    showToast(`Equipped ${item.name} in ${slotId.toUpperCase()}${paidVal > 0 ? ` (${paidVal} ${currShort()} logged)` : ''}!`);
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
        state.sheet = Object.assign({}, cmp.newSheet);
        state.items[slotId] = item;
        if (item.specialFlags && item.specialFlags.doublesAccuracy) state.flags.lycosidae = true;
        const paidVal = Number(document.getElementById('cmpCostPaid').value) || 0;
        if (paidVal > 0) {
          state.spentBySlot[slotId] = (state.spentBySlot[slotId] || 0) + paidVal;
          delete state.budgetOverrides[slotId];
        }
        document.getElementById('smartPasteInput').value = '';
        box.classList.add('hidden');
        syncInputsFromState();
        renderAll();
        showToast(`Equipped ${item.name} in ${slotId.toUpperCase()} & synced live sheet!`);
      });
    }
  }

  function loadDemoCharacter() {
    const sample = PROFILES.sampleCharacter;
    const prof = COACH.getProfile(sample.profileId);
    state = createDefaultState();
    state.profileId = sample.profileId;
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
    showToast('Loaded Lv 42 Riptide Amazon demo! Click any Trade link or paste an upgrade.');
  }

  function bindEvents() {
    document.getElementById('selectProfile').addEventListener('change', (e) => {
      const p = COACH.getProfile(e.target.value);
      state.profileId = p.id;
      state.defenseType = p.defenseType;
      state.targetSpirit = p.targetSpirit;
      state.flags = Object.assign({}, p.flags);
      state.weights = Object.assign({}, p.weights);
      syncInputsFromState();
      renderAll();
      showToast(`Loaded profile: ${p.name}`);
    });

    document.getElementById('selectLeague').addEventListener('change', (e) => { state.league = e.target.value; renderAll(); });
    document.getElementById('selectStage').addEventListener('change', (e) => { state.stageId = e.target.value; renderAll(); });
    document.getElementById('inputLevel').addEventListener('change', (e) => { state.level = Math.max(1, Math.min(100, Number(e.target.value) || 1)); renderAll(); });
    document.getElementById('inputBudget').addEventListener('change', (e) => { state.totalBudget = Math.max(0, Number(e.target.value) || 0); state.budgetOverrides = {}; renderAll(); });
    document.getElementById('selectCurrency').addEventListener('change', (e) => { state.currency = e.target.value; state.budgetOverrides = {}; renderAll(); });
    document.getElementById('inputTargetSpirit').addEventListener('change', (e) => { state.targetSpirit = Math.max(0, Number(e.target.value) || 0); renderAll(); });
    document.getElementById('selectDefense').addEventListener('change', (e) => { state.defenseType = e.target.value; renderAll(); });

    document.getElementById('flagLycosidae').addEventListener('change', (e) => { state.flags.lycosidae = e.target.checked; renderAll(); });
    document.getElementById('flagBeastial').addEventListener('change', (e) => { state.flags.beastialSkin = e.target.checked; renderAll(); });
    document.getElementById('flagCI').addEventListener('change', (e) => { state.flags.ci = e.target.checked; renderAll(); });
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
      document.getElementById('btnPasteApply').textContent = 'Equip Item';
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
      state = createDefaultState();
      syncInputsFromState();
      renderAll();
      showToast('Cleared all gear and reset Coach.');
    });

    document.getElementById('btnResetWeights').addEventListener('click', () => {
      const p = COACH.getProfile(state.profileId);
      state.weights = Object.assign({}, p.weights);
      renderAll();
      showToast('Weights reset to preset defaults.');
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
        if (!res) {
          showToast('Invalid .build file.');
          return;
        }
        const p = COACH.getProfile(res.profileId);
        state.profileId = p.id;
        state.defenseType = p.defenseType;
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
