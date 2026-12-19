# AzzyAI Web Configuration

Browser-based configuration tool for [AzzyAI](https://github.com/jknpj/AzzyAI), the Ragnarok Online homunculus and mercenary AI. It has the same features as the Windows `AzzyAIConfig.exe` GUI, but runs in any modern browser and needs no installation or build step.

## Quick start

Hosted version: **https://jknpj.github.io/AzzyAI-webgui/** (Renewal). The Pre-Renewal build has its own page: **https://jknpj.github.io/AzzyAI-webgui/prerenewal/**. You can also open `index.html` from a download (a local `file://` page works, as does any static host).

1. **File > Open USER_AI folder** and select your client's `AI\USER_AI` folder. Without a folder, the defaults are loaded and your installed settings are **not** being read.
2. Edit the settings. Use the 🌐 menu to switch between English, Português and Español.
3. Click **Apply**:
   - **Chrome / Edge**: the `.lua` files are written directly into the `USER_AI` folder (File System Access API). The browser asks for permission the first time.
   - **Firefox / Safari**: these browsers cannot write to folders, so Apply downloads `AzzyAI_config.zip`. Extract it into `USER_AI`.
4. In the game, reload the AI so it reads the new files.

The last applied configuration is kept in the browser's local storage and reloaded next time. The page warns before closing if there are unapplied edits.

## Features

- **Homunculus settings** (`H_Config.lua`): every option, grouped in the same categories as the desktop GUI, with search across all categories, Homunculus S / base type filters and a description for each option.
- **Mercenary settings** (`M_Config.lua`): categorized (collapsible groups) or alphabetical view, with search.
- **Changes at a glance**: options that differ from the default are marked and have a ↺ button to restore the default; "Only changed from default" lists just those. The footer and the tabs show what has not been applied yet.
- **Tactics** (`H_Tactics.lua`, `M_Tactics.lua`): add, edit and remove per-monster tactics. **Suggest tactics** fills in rows from the monster database: pick a map to add every monster that spawns there, add single monsters by name or ID, or add all plants and mushrooms. Each row follows what the monster is: plants are only hit back without skills, MVPs and other bosses only when they attack, aggressive monsters first, passive ones after, aggressive monsters that can't move are ignored. Row names include the element ("Dimik (Earth 2)"), since several monsters share a name.
- **PVP tactics** (`H_PVP_Tact.lua`, `M_PVP_Tact.lua`).
- **Extra options** (`H_Extra.lua`, `M_Extra.lua`): free-text editor.
- **Apply / Revert**, import and export of individual files or all files at once.
- Official / private server selection (`ServerType`).
- **Three languages**: English, Português (BR) and Español (LatAm). The 🌐 menu switches the whole interface, the option descriptions, the list labels and the tactics; the choice is remembered and the first visit follows the browser language. Setting names stay in English, since they are the names in the `.lua` files.
- **Homunculus skills**: a skill window with the icons of the selected homunculi (click one to see only its settings), a skill icon next to each setting that controls a skill, and a skill card with the official LATAM numbers at max level and the in-game description in the chosen language. Icons, official names and descriptions are a local copy (`skilldata.js`, `img/skills/`), so the page works offline and loads nothing from third-party sites except Bootstrap/JSZip.
- **Ragnarok look** in both themes: blue title bars and framed panels like the in-game windows, in a light and a dark version (or following the system), plus a layout that works on phones.
- Works with the current **AzzyAI** and with the **classic AzzyAI** (classic branch, config GUI 1.56). See below.

## AzzyAI versions

The selector at the bottom left chooses which AzzyAI the files are for:

- **AzzyAI**: every option.
- **AzzyAI Classic**: hides the options the classic AI does not use (server type, the newer Homunculus S skills, Dieter Tempering/Blast Forge, Eira Light of Regenerate, inherited Bloodlust/SBR44) and does not write them to `H_Config.lua`.

When you open a `USER_AI` folder, the version is detected automatically: the current AI defines `ServerType` in `Defaults.lua`, the classic AI does not. Tactics and PVP tactics files have the same format in both versions. The list of options the classic AI lacks is `AzzyHomHgOnly` in `homSchema.js`.

## Notes on some newer options

**AzzyAI 2.2.0+: Autobuff Options > SuppressSelfBuffsInSafeMaps** is off by default.
Enable it and edit **SafeMapNPCs** to recognize safe areas by player-supplied NPC sprite/class
IDs, optionally `ID@X:Y`, separated by commas or spaces. The list starts empty; there is no
hard-coded city/NPC database. Use the `type` from `AAI_ACTORS`, not the runtime `Actor` number.
Detection lasts until the AI reloads (normally on map changes), even if the NPC leaves view.
It suppresses automatic self-buffs, not manual skills, healing, attacks or buffs on other players.
Shared sprites/coordinates can produce false matches; this is not a direct map-name API.
See the [setup guide](https://github.com/jknpj/AzzyAI/blob/main/docs/REFERENCE.md#34-buff-skills).
The fields are hidden in Classic mode. Run `node tools/test-npc-markers.js` to check the
restricted marker format and configuration round-trips.

**AutoSkill Options > CastInterruptLimit** (default 3, 0 disables) and
**CastInterruptPause** (default 5000 ms) configure a temporary per-skill pause
after confirmed offensive cast interruptions. Successful casts reset the count;
buffs, combos and unconfirmed refusals are excluded. This is AI selection
backoff, not a change to skill mechanics or server cooldowns.
`CastInterruptUnconfirmed` is disabled by default. Enable it to also count
failures without visible casting or confirmed completion when the target is
alive/in range and SP is sufficient; these may include server refusals.

For Eleanor, **AutoSkill Options > SphereTrackInterval** sets the minimum
milliseconds between attack attempts counted toward the fighting-style sphere
estimate (positive integer, default 800). It is not a skill cooldown; use shorter
intervals only for faster homunculi. The setting is saved in `H_Config.lua`;
an `H_Extra.lua` override takes precedence. `AutoComboSpheres` controls the
start of automatic combos, not each follow-up. `AutoSkillDelay=0` removes
the extra AI margin but does not remove server cooldowns (the shipped
`H_Config.lua` uses 200, the built-in default and `M_Config.lua` use 400).

## Using it in an AzzyAI fork

Add this repository as a submodule next to `USER_AI`:

```
git submodule add https://github.com/jknpj/AzzyAI-webgui.git webgui
```

**Help > Documentation** opens `../USER_AI/Documentation.pdf` when the page sits next to `USER_AI`; otherwise (e.g. on GitHub Pages) it opens `DOC_ONLINE_URL` from `app.js`.

Things specific to a fork:

- `templates.js`: default contents of the `.lua` files, used when no folder is open. Keep it in sync with your fork's `USER_AI`.
- `homSchema.js` / `merSchema.js`: the options shown in each tab, with their types, ranges and descriptions. Add entries here when your fork adds new config options, and their translations to `i18n.desc.pt.js` / `i18n.desc.es.js` (untranslated ones show in English).
- `skills.js`: which settings belong to which skill, and the skill numbers shown on the skill card (official values from `USER_AI/H_SkillList.lua`).
- `app.js`: `aboutText()` (Help > About) and `DOC_ONLINE_URL`.

## Translations

UI text is written in English in the code and translated through `tr('English text')` (`app.js`) or `data-i18n="English text"` attributes (`index.html`). `i18n.strings.js` maps each English text to its Portuguese and Spanish version; setting descriptions are in `i18n.desc.pt.js` and `i18n.desc.es.js`, keyed by setting name. Anything without a translation falls back to English, so a new string can be added to the code first and translated later.

## Skill data

`data/` (see below) is generated from these files by `tools/dump-data.js` and consumed by the native desktop app.

`skilldata.js` (official names and in-game descriptions) and `img/skills/<id>.png` are generated from the [Divine Pride API](https://www.divine-pride.net/tools/api-doc) by `skilldata_sync.py`: English from the iRO client, Portuguese from the LATAM client. Divine Pride has no Spanish LATAM text (the LATAM server always answers in Portuguese), so in Spanish the page shows the Spanish names from `skills.js` and the English in-game descriptions. It needs a free API key from your Divine Pride profile and only the Python standard library:

```
set DIVINEPRIDE_API_KEY=<your key>
python skilldata_sync.py
```

The skills it fetches are the ones listed in `skills.js`. API answers are cached in `.cache/` (git-ignored), so running it again only asks for new skills; `--refresh` fetches everything again. Behind a proxy, set `HTTPS_PROXY` first. Until it has been run, the page uses the built-in names in `skills.js` and shows no descriptions.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page layout and the Ragnarok light/dark look (Bootstrap 5, JSZip from CDN) |
| `app.js` | UI, Apply/Revert, import/export, folder access |
| `luaConfig.js` | Reads and writes `H_Config.lua` / `M_Config.lua`, keeping unknown lines |
| `tactics.js` | Reads and writes tactics and PVP tactics files |
| `homSchema.js`, `merSchema.js` | Option definitions |
| `skills.js` | Homunculus skills: related settings, numbers, built-in names |
| `skilldata.js`, `img/skills/` | Official skill names, descriptions and icons (generated by `skilldata_sync.py`) |
| `tactSuggest.js` | Suggested tactics rows from the monster database |
| `mobdata.js` | Monsters (name, level, element, boss/MVP/plant/aggressive) and the maps they spawn on, from rAthena Renewal; generated by `tools/harness/rathena_sync.py` in the AzzyAI repository |
| `i18n.js` | Language selection and lookup |
| `i18n.strings.js` | UI text in Portuguese and Spanish |
| `i18n.desc.pt.js`, `i18n.desc.es.js` | Option descriptions in Portuguese and Spanish |
| `templates.js` | Default `.lua` files |
| `azzyai.ico` | Icon (by Kami Kali) |
| `LICENSE` | GNU General Public License v3.0 |

All scripts are plain classic scripts (no modules, no build), so the page also works from `file://`, also without a connection once Bootstrap and JSZip are in the browser cache.

## Development

`.github/workflows/pages.yml` runs `node --check` on every push and pull request, and publishes the site to GitHub Pages on pushes to `main`.

Syntax check (Windows `cmd`):

```
for %f in (*.js) do node --check %f
```

## License

This project is licensed under the [GNU General Public License v3.0](LICENSE) (GPL-3.0). Third-party material keeps its own terms: Bootstrap and JSZip are loaded from their CDNs, and skill names, descriptions and icons come from Divine Pride. Ragnarok Online is property of Gravity Co.

## Credits

AzzyAI by Dr. Azzy. Desktop GUI by Machiavellian and contributors. Icon by Kami Kali. Skill icons, names and descriptions from [Divine Pride](https://www.divine-pride.net). Ragnarok Online is property of Gravity Co.

This page is part of the community continuation at [jknpj/AzzyAI](https://github.com/jknpj/AzzyAI): the AI, the manuals and this tool ship together in each release ZIP.
