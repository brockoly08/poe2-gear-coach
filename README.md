# PoE 2 1.0 Gear Upgrade Coach

A **free, open-source, 100% client-side** web app for **Path of Exile 2 (1.0 — *Conquerors of Wraeclast*)** that turns gearing during the campaign and early-to-mid maps into a fast, zero-spreadsheet loop.

No Path of Building setup required. No login, no backend, no API keys—runs straight in your browser on GitHub Pages.

## Features (v1.3 — Endgame & Custom Weights Edition)
- **60 Live-Verified PoE 2 `1.0` Trade Stats + Per-Slot Custom Weights:** Includes `% increased Physical Damage`, `% Ele Damage with Attacks`, all `+Level of Skills` (`Melee`, `Projectile`, `Spell`, `Minion`, `Attack`, `Cold/Fire/Lightning/Chaos Spell`), `Deflection`, `Gain % as Extra Cold/Fire/Lightning/Chaos`, `Skill Speed`, `+Base Crit`, `Life/Mana Leech`, searchable globally or overridden **per-slot** inside each slot's `Weights` modal—with 1-click **Share / Import** preset codes (`POE2GC:...`).
- **Auto "Beat Equipped" Upgrade Floor (`+5% / +15% / +25%`):** Scores your currently equipped item using your exact weights and sets PoE 2 Trade's `Weighted Sum Min` strictly above it so endgame searches skip sidegrades.
- **Endgame Crafting & Weapon Focus Filters:** Filter by **Open Prefix / Open Suffix**, **Uncorrupted Only**, **Min Item Level (`iLvl 81/82+`)**, **Hard `+Skills`**, **Ele Weakness Overcap (`90% / 105%`)**, **Chaos Res Cap (`75%`)**, **Weapon Focus Modes** (`Total DPS`, `Phys DPS`, `Ele DPS`, `High Base Crit 8%+`, `Fast APS 1.65+`, or `Weighted Mods`), and **Endgame Soul Cores / Greater Runes**.
- **Full 1.0 Build Identity Selectors (All 10 Classes & 26 Ascendancies):** Pick any Class, Ascendancy, Main Weapon (17 weapon types, strictly locking Trade searches), Off-Hand (Shield, Buckler, Quiver, Focus, Dual Wield, or None for 2H), Defense Base (including Hybrid & `All / Any Defense`), and Damage Style.
- **Global Instant `Ctrl + V`, PoB 2 Import & 1-Click Auto-Fill From Gear:** Equip items in 1 keystroke or import an entire Path of Building 2 export string locally in your browser.
- **Total Budget Allocator & Dynamic Re-Pooler:** Scores every slot's bottleneck severity (`0-100`), highlights your `#1 START HERE` slot, protects strong uniques (`Lycosidae`, `Polcirkeln`, `Midnight Braid`, `Riptide`, etc.) as `KEEP`, and re-pools leftover currency whenever you spend less than budgeted.
- **Live Sheet Re-Weighting, Upgrade History & 1-Click Undo:** Shows top-3 search focus tags directly on each card, flashes green/red stat diffs on swap, logs your upgrades, and supports 1-click Undo.
- **Compare Before Buying & Free 0-Exalt Rune Solver:** Compare trade listings before buying (with STR/DEX/INT warnings) and solve free armor/weapon Rune sockets to cap resists for `0` Exalts.

## Hosting Free on GitHub Pages
1. Create a public repo named `poe2-gear-coach` on GitHub.
2. Upload all files (`index.html`, `styles.css`, `stat_ids.js`, `profiles.js`, `parser.js`, `coach_engine.js`, `app.js`, `README.md`).
3. Go to **Settings -> Pages -> Deploy from branch (`main` / `/ (root)`)**.
4. Live at `https://<your-username>.github.io/poe2-gear-coach/`.

*Sister project to [PoE 2 1.0 Build Forge](https://brockoly08.github.io/poe2-build-forge/). Not affiliated with Grinding Gear Games.*
