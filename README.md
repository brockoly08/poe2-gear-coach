# PoE 2 1.0 Gear Upgrade Coach

A **free, open-source, 100% client-side** web app for **Path of Exile 2 (1.0 — *Conquerors of Wraeclast*)** that turns gearing during the campaign and early-to-mid maps into a fast, zero-spreadsheet loop.

No Path of Building setup required. No login, no backend, no API keys—runs straight in your browser on GitHub Pages.

## Features (v1.2)
- **Full 1.0 Build Identity Selectors (All 10 Classes & 26 Ascendancies):** Pick any Class, Ascendancy, Main Weapon (17 weapon types, strictly locking Trade searches), Off-Hand (Shield, Buckler, Quiver, Focus, Dual Wield, or None for 2H), Defense Base (`Evasion`, `Armour`, `Energy Shield`, `Armour + Evasion`, `Evasion + ES`, `Armour + ES`, or `All / Any Defense`), and Damage Style to auto-generate tailored weights & searches.
- **Global Instant `Ctrl + V` + Batch Multi-Item Paste:** Press `Ctrl + V` anywhere on the page after copying an item in PoE 2 to equip it in 1 keystroke—or batch-paste multiple items at once.
- **1-Click Path of Building 2 Export Code Importer:** Paste any PoB 2 export string to populate Level, Archetype, and all 10 equipped gear slots locally in your browser (using native `DecompressionStream`).
- **1-Click "Auto-Fill From Gear":** Auto-calculates your Act-adjusted Elemental Resistances, Campaign Spirit, and estimated Life from your pasted items with zero manual sheet typing.
- **14 Curated 1.0 Archetype Presets (incl. Knight Duelist & Assassin Shadow) + Custom Stat Weights:** Pick a preset, import a `.build` file from [PoE 2 Build Forge](https://brockoly08.github.io/poe2-build-forge/), or customize any of the 33 verified stat weights directly.
- **Total Budget Allocator & Dynamic Re-Pooler:** Scores every slot's bottleneck severity (`0-100`), highlights your `#1 START HERE` slot, protects strong uniques (`Lycosidae`, `Polcirkeln`, `Midnight Braid`, `Riptide`, etc.) as `KEEP`, and re-pools leftover currency whenever you spend less than budgeted.
- **Live Sheet Re-Weighting, Upgrade History & 1-Click Undo:** Shows top-3 search focus tags directly on each card, flashes green/red stat diffs on swap, logs your upgrades, and supports 1-click Undo.
- **Compare Before Buying & Free 0-Exalt Rune Solver:** Compare trade listings before buying (with STR/DEX/INT warnings) and solve free armor/weapon Rune sockets to cap resists for `0` Exalts.

## Hosting Free on GitHub Pages
1. Create a public repo named `poe2-gear-coach` on GitHub.
2. Upload all files (`index.html`, `styles.css`, `stat_ids.js`, `profiles.js`, `parser.js`, `coach_engine.js`, `app.js`, `README.md`).
3. Go to **Settings -> Pages -> Deploy from branch (`main` / `/ (root)`)**.
4. Live at `https://<your-username>.github.io/poe2-gear-coach/`.

*Sister project to [PoE 2 1.0 Build Forge](https://brockoly08.github.io/poe2-build-forge/). Not affiliated with Grinding Gear Games.*
