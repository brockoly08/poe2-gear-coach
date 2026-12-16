# PoE 2 1.0 Gear Upgrade Coach

A **free, open-source, 100% client-side** web app for **Path of Exile 2 (1.0 — *Conquerors of Wraeclast*)** that turns gearing during the campaign and early-to-mid maps into a fast, zero-spreadsheet loop.

No Path of Building setup required. No login, no backend, no API keys—runs straight in your browser on GitHub Pages.

## Features
- **Smart `Ctrl + C` Item Parser:** Hover any item in PoE 2 (`Ctrl + C` or `Ctrl + Alt + C`), paste it in, and the Coach automatically extracts slot, DPS, Evasion/Armour/ES, resists, attributes, open Prefixes/Suffixes, and empty Rune sockets.
- **12 Curated 1.0 Archetype Presets + Full Custom Stat Weight Editor:** Pick a preset (*Amazon Accuracy-Crit Cold*, *Pathfinder Poison Bow*, *Lich ED/Contagion*, *Pure ES Caster*, *Infernalist Minion*, *Titan Slam*, etc.), drag-and-drop a `.build` file from [PoE 2 Build Forge](https://brockoly08.github.io/poe2-build-forge/), or customize any of the 33 verified stat weights directly.
- **Total Budget Allocator & Dynamic Re-Pooler:** Enter your total Exalted or Divine budget. The Coach scores every slot's bottleneck severity (`0-100`), marks strong uniques (`Lycosidae`, `Polcirkeln`, `Midnight Braid`, `Riptide`, etc.) as `KEEP`, splits your budget across the slots that actually need upgrades, and re-pools leftover currency whenever you buy a piece for less than budgeted.
- **Live Sheet Re-Weighting & 1-Click Weighted Sum Trade Links:** Clicking any slot's **Trade** button subtracts the *old* item's stats from your character sheet, filters strictly to mods rollable on that slot, and opens an official `pathofexile.com/trade2` `?q=` Weighted Sum search sorted highest score first.
- **Compare Before Buying:** Paste any trade listing into Compare mode to see exact green/red stat deltas, projected resists/life, and attribute requirement warnings *before* spending currency.
- **Free 0-Exalt Rune & Socket Cap Solver:** Scans all open armor & weapon Rune sockets across your gear and computes the exact Desert / Glacial / Storm / Iron / Body Rune setup to cap resistances for `0` Exalts.

## Hosting Free on GitHub Pages
1. Create a public repo named `poe2-gear-coach` on GitHub.
2. Upload all files (`index.html`, `styles.css`, `app.js`, `parser.js`, `coach_engine.js`, `README.md`, and the `data/` folder).
3. Go to **Settings -> Pages -> Deploy from branch (`main` / `/ (root)`)**.
4. Live at `https://<your-username>.github.io/poe2-gear-coach/`.

*Sister project to [PoE 2 1.0 Build Forge](https://brockoly08.github.io/poe2-build-forge/). Not affiliated with Grinding Gear Games.*
