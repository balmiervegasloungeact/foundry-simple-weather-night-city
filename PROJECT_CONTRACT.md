# PROJECT CONTRACT: Simple Weather: Night City Edition

**Updated: 2026-12-05 (v0.3.3)**  
**Status: Living development contract, authoritative for subsequent work**

## 1. Objective and non-negotiable architecture

Build a **genuine fork of Simple Weather v1.20.2** for Cyberpunk RED in **Foundry VTT 12.343**, using the official *Night City Weather* DLC as the authoritative rules source. This is **not** a new lightweight weather application inspired by Simple Weather.

- Preserve the original `WeatherApplication`, Handlebars UI/layout, player view, chat, keyboard controls, sound system, settings, scene integration, weather history and original `WeatherEffects`/FXMaster lifecycle wherever practical.
- Replace the original biome, humidity, climate and hex-flower **weather generation and weather-condition mappings** with DLC seasonal tables and rules.
- Remove forecasting entirely: no forecast UI, generation, settings or calculations.
- Avoid unnecessary reimplementation of existing Simple Weather features. Modify the original architecture and source, retaining upstream attribution and reviewing its license before redistribution.
- Use **Simple Calendar 2.4.18** and **FXMaster 7.5.2** as explicit integration targets.
- Keep the original Simple Weather source, not the earlier independent Night City prototype, as the architectural foundation.

## 2. Cyberpunk RED weather requirements

- Strict RAW seasonal 1d6 temperature and separate 1d6 Current Conditions rolls; on Strange Weather, use an independent 1d10 condition-table roll, 1d10 duration-column roll, then 1d6 duration-amount roll (project interpretation).
- Use the correct calendar month/season; Simple Calendar's API date has **zero-based month and day indexes**. Present human-readable dates as 1-based.
- Celsius-first everywhere (window, manual controls, chat). Fahrenheit may be retained internally for interoperability.
- Manual weather selection: **six season-specific temperature entries and six season-specific condition entries**, preserving duplicates as distinct die faces.
- Disable Strange Weather and duration dropdowns unless Current Conditions is set to Strange Weather; enable immediately when selected.
- Strange events persist for their RAW duration and may overlap with separately generated daily conditions and other ongoing strange events. Do not suppress a normal daily roll merely because an event remains active.
- Track events by in-game date/time rather than by number of calendar advances. Support jumping over dates and backtracking; sub-day events require accurate time handling.
- No automatic actor damage or automatic application of conditions. The GM applies weather conditions manually (sections 18-20); their skill penalties then apply automatically. Chat may show concise GM mechanical reminders and DLC references; do not reproduce protected DLC prose.

## 3. Calendar, history and user workflow

The same Foundry world hosts **two weekly gaming groups**. The GM frequently jumps between dates.

- Generate weather **once per previously unrecorded in-game date**. Revisit restores the exact original result; never reroll automatically.
- Persist weather and ongoing strange events across Foundry restarts and across calendar jumps.
- Separate **Pause Generation** (no new rolls, saved dates may restore) from **Freeze Display** (display and FX remain unchanged while dates move).
- Keep manual regeneration and manual overrides. Avoid data loss and migrate existing records from the previous `simple-weather-night-city` beta settings (`records` and/or `nightCityRecords`) without silently overwriting newer entries.
- Automatically post a Celsius-first chat announcement when a new date is generated, on Regenerate, and (from v0.3.3) on Apply Night City Weather; never repost merely for revisiting an existing date.
- Handle rapid date changes and multiple calendar hooks without duplicate rolls, lost latest-date updates, or duplicate chat posts.
- Preserve original player-facing functionality and settings wherever practical.

## 4. Visual effects and sounds

- **Reuse and extend original Simple Weather's FXMaster and sound integration** instead of creating an unrelated effects manager.
- Per-scene Night City FX opt-in belongs **once on the Scene Configuration Ambience tab**, not repeated across tabs. Keep the global Off mode.
- Render weather particles **below tokens**.
- Own and remove only effects created by this module. Preserve manually configured FXMaster effects and unrelated filters. Changing to Clear must remove the module's rain/sleet; effects must not accumulate when switching scenes or weather.
- **Overcast:** uses the GM's exported light fog preset, controlled by the world setting *Night City: Overcast fog effect* (default on, per GM's v0.2.7 testing; supersedes the earlier "no Overcast visual"). Keep lightning infrequent, natural-looking and less intense.
- Distinct visible presets for Light/Heavy Rain, Sleet, Acid Rain (green), Blood Rain (red), Deadly Thunderstorm, Dust Storm, Ash Storm, Inversion Smog and Radioactive Windstorm where FXMaster supports them. Flooding/Blackout need no invented particle effect.
- Test scene switching, cleanup, overlapping effects, sounds, sound cleanup, manual FX preservation, and FXMaster 7.5.2 compatibility in Foundry, not just by syntax inspection.

## 5. Identity and reference versions

- Production module ID: `simple-weather-night-city`
- GitHub repository: `https://github.com/balmiervegasloungeact/foundry-simple-weather-night-city`
- Production release ZIP: `simple-weather-night-city.zip`
- Stable update manifest: `https://raw.githubusercontent.com/balmiervegasloungeact/foundry-simple-weather-night-city/main/module.json`
- Release download pattern: `https://github.com/balmiervegasloungeact/foundry-simple-weather-night-city/releases/download/<version>/simple-weather-night-city.zip`
- Separate staging module ID, when needed: `simple-weather-night-city-staging` (do not enable staging and production simultaneously).
- References: `sw1.20.2-module.txt`, `simple-calendar-v2.4.18.txt`, `FXMaster-7.5.2.txt`, `RTG-CPR-NightCityWeather.pdf`, and previous custom beta archive when needed for migration comparisons.
- Do not repeatedly request unchanged reference archives if available from the conversation or repository.

## 6. Development pace and release policy (updated decision)

- **User priority: minimize manual work and elapsed time.** Do substantial implementation, review, automated tests and packaging checks on the assistant side; batch related fixes when practical.
- **Updated decision supersedes the previous “avoid releases until fully validated” gate:** The user explicitly prefers normal versioned releases and real-world testing over indefinitely delaying builds for theoretical compatibility. Deliver a usable test build when code-level checks pass, clearly label unverified behavior, and consolidate fixes in subsequent releases.
- No pre-release designation is necessary for this single-user personal project. Normal GitHub releases are acceptable.
- Do not overstate validation. Distinguish unit/static tests, successful packaging, GitHub Actions success, and **actual Foundry V12 runtime testing**.
- Keep CPR-Test backed up; test there before enabling new builds in the live campaign. Do not require multiple tiny test rounds when one consolidated checklist will do.
- A release may contain several known bugs. Record known limitations and prioritize startup failures, calendar integrity, data preservation and FX cleanup.
- Work Microsoft 365 Copilot and personal GitHub are separate. Never ask for passwords or personal access tokens in chat; no assumption of GitHub write access from Copilot.

## 7. GitHub Actions: established single-ZIP publishing workflow

**This replaces earlier instructions to upload extracted source trees, install Git/gh/PowerShell, rename release assets, or manually attach `module.json`.**

The repository uses `.github/workflows/release.yml`, displayed as **Build and publish Night City Weather from one ZIP**.

1. Assistant supplies a small ZIP named **exactly** `night-city-source.zip` (not `Download night-city-source.zip` or a versioned filename). It contains the source and build tools but excludes the unchanged ~45 MB upstream sound assets.
2. User uploads **that one ZIP unextracted to the repository root** using GitHub's browser upload interface and commits to `main`. Browser uploads have a 25 MiB per-file limit, so keep this source ZIP small.
3. A push to `main` triggers the build workflow. It extracts the source, validates the manifest and JS, retrieves unchanged sound assets from upstream Simple Weather v1.20.2, packages `simple-weather-night-city.zip`, and produces an Actions artifact.
4. **Publishing is automatic:** a push to `main` triggers validation, packaging and, only if those succeed, publication of the versioned GitHub Release. No manual `Run workflow` step is part of the normal process. Manual dispatch remains available for troubleshooting or exceptional circumstances.
5. The workflow publishes a **normal versioned GitHub release**, attaching `simple-weather-night-city.zip` and `module.json`. **The release workflow does not itself update the repository-root `module.json`.** The root manifest must match the release version and download URL for Foundry to detect the update; verify or synchronize it as a separate release prerequisite.
6. Increase the `version` and corresponding `download` URL inside the source `module.json` for each new release, and keep the repository-root `module.json` synchronized. Do not reuse an existing release tag or silently overwrite an existing release. A failed validation, packaging or publishing step must fail the workflow, not publish an incomplete release.
7. The expected end-user experience is Foundry Setup → Add-on Modules → **Update**, without uninstall/reinstall, provided the installed module uses the stable manifest URL. Older installations may still point at version-specific or `/releases/latest/` URLs and require one-time correction.

**Historical verification, 2026-12-04:** GitHub Actions workflow run **#9** succeeded with both **build** and **publish** green under the earlier manual-publish configuration; one build artifact of approximately 46.3 MB was produced. Run #10 built successfully on push but did not publish because the old publish job required `workflow_dispatch`. That restriction was removed in the corrected workflow for v0.2.1. **Automatic publishing after this correction remains unverified until a push-run produces the versioned release and required assets.** GitHub Actions success does not establish Foundry runtime functionality. Confirm release assets, stable manifest synchronization and Foundry update detection separately.

### Release verification and operating procedure (v0.2.1 workflow correction)

- Normal workflow: **Upload `night-city-source.zip` → Commit to `main` → Automatic validation → Automatic build → Automatic GitHub Release → Foundry Update** (once the stable root manifest is synchronized).
- A green **build** is not proof of publication. Verify the matching versioned GitHub Release and both required assets (`simple-weather-night-city.zip` and `module.json`) before declaring a release published.
- The publish job must depend on successful validation and packaging, run for pushes to `main`, and reject duplicate version tags. Never overwrite an existing release silently.
- Keep the former manual-publishing instructions only as historical context; they are superseded by this procedure.

### Packaging safeguards

- Keep `module.json` at the root of the installable ZIP, with matching module ID, version, stable manifest URL and version-specific download URL.
- Preserve correct relative paths for `scripts/`, `styles/`, `templates/`, `lang/`, `sounds/` and other runtime assets.
- Validate archive integrity, referenced files, JS syntax and weather rules before publishing.
- If upstream sound retrieval fails, stop the workflow instead of publishing an incomplete package.
- Do not confuse the small **source ZIP** (`night-city-source.zip`) with the complete **Foundry installation ZIP** (`simple-weather-night-city.zip`).

## 8. Development and testing history

### Prototype v0.1.x (reference only)

- The original standalone implementation demonstrated working calendar date recognition, weather generation, persistent history across dates and restarts, pause/freeze, Celsius-first manual controls, chat announcements and overlapping strange events in CPR-Test.
- It did **not** preserve Simple Weather's full original UI and architecture; FXMaster cleanup was unreliable, and visual mapping was incomplete. This led to the architectural restart.
- Preserve lessons and migrate data, but **do not use the prototype as the architectural base**.

### Architectural rebuild / staging

- Recovered Simple Weather v1.20.2 TypeScript sources from its source map; preserved original templates, sounds, styles and effects architecture.
- Integrated a DLC weather-rules engine, seasonal manual controls, event history, and original-app FX mapping into source. Static tests and compilation were performed, but they did not prove runtime compatibility.
- Staging `0.2.0-staging.1` failed initial startup in CPR-Test. Reported errors included unregistered `previousVersion` setting, undefined `attachedMode`, undefined `simpleCalendarInstalled`, and undefined `DEV`. A separate Chrome extension `DOMMonitor.resume` error was unrelated to the Foundry module.
- Initialization guards and migration changes were made for version `0.2.0`, but **a successful live startup of that version has not yet been confirmed**. Do not mark it as fixed solely because GitHub Actions succeeded.

### Current status at contract update

- GitHub Actions one-ZIP build and publish workflow is operational (run #9 green).
- Version `0.2.0` release publication was triggered successfully through automation. Verify the GitHub release assets and test the module in CPR-Test.
- Foundry's Update button is the preferred ongoing installation path, using the stable manifest URL.
- Next priority: confirm startup, original UI, calendar and persistence, player view, FXMaster lifecycle, sounds, event duration and migration in the real Foundry V12.343 test world. Record multiple issues and fix them together.

## 9. Acceptance checklist

A release is suitable for the **live campaign** only after:

- [ ] Original Simple Weather interface opens and settings appear without startup errors.
- [ ] Correct Simple Calendar date, zero-based indexing and seasonal RAW tables.
- [ ] Daily weather persists across date jumps and restarts; no duplicate rolls or chat.
- [ ] Pause/freeze/manual seasonal controls work.
- [ ] Overlapping strange events persist for correct in-game durations.
- [ ] Player-facing view, chat and original sounds function.
- [ ] FXMaster effects activate, clean up, layer below tokens, preserve manual effects and respect scene opt-in.
- [ ] Forecast functionality is absent.
- [ ] Existing world records migrate safely; backups remain available.
- [ ] Manifest-driven Foundry Update works without repeated reinstalls.
- [ ] Upstream attribution and license obligations are satisfied.

**Do not mistake a green GitHub Actions run for passing this acceptance checklist.**

### 10. Exact deliverable filenames (mandatory)

- **All delivered files must use their exact intended filenames, without any extra words or prefixes.** Never add `Download `, `Here is `, `Updated `, or other descriptive text to the actual filename.
- Descriptive language belongs in the chat link label, **not in the downloadable file's name**. For example, a link labelled "Download project contract" must point to a file actually named `PROJECT_CONTRACT.md`.
- Before delivering a file, verify the on-disk filename and the actual downloadable filename. Do not assume the link's display label determines the saved filename.
- Use exactly these names when applicable:
  - `PROJECT_CONTRACT.md` for the project contract.
  - `night-city-source.zip` for the small source ZIP uploaded to GitHub.
  - `simple-weather-night-city.zip` for the Foundry installation/release asset.
  - `module.json` for the manifest.
  - `release.yml` for the GitHub Actions workflow inside `.github/workflows/`.
- **Case, spaces, punctuation, and extensions matter.** Any filename referenced by GitHub Actions, Foundry, or another automated process must match its expected name exactly.
- Do not ask the user to rename a generated file as part of the normal workflow. If a generated download acquires an unwanted prefix, correct the deliverable and its link before handing it over.
- When creating a ZIP, validate both the ZIP's own filename and its internal paths and filenames.
- Treat filename mismatches as release-blocking packaging defects, not as user error. This requirement is informed by previous failures involving `Download night-city-source.zip` and `Download PROJECT_CONTRACT.md`.

## 11. v0.2.2 authoritative source build correction

- The root `night-city-source.zip` is the only authoritative source input for GitHub Actions. Build in a clean extracted directory, not from loose repository files.
- Verify the packaged `scripts/index.js` matches the source ZIP entrypoint byte-for-byte and contains startup regression fixes.
- Publish only after packaging and tests succeed; then synchronize repository-root `module.json` to the published version.
- Commits unrelated to the source ZIP must not republish an existing version.
- v0.2.1 failed CPR-Test startup with the previous weather-window and chat-function errors. v0.2.2 is untested in Foundry until CPR-Test confirms it.

## 12. v0.2.3 Handlebars template regression

- v0.2.2 packaging and automatic publication worked, but CPR-Test exposed an unclosed `{{#if isGM}}` block in `templates/weather-dialog.hbs`, preventing the original window from rendering.
- v0.2.3 closes that block before the toolbar and adds a template-block validation step to GitHub Actions. A balanced-block check is a structural safeguard, not a full Foundry runtime test.

## 13. v0.2.4 integrated controls and calendar restoration
- Restore compact calendar date/time area, including for clients with legacy `dateBox: false` settings.
- Reuse original Season selector (Sync, Spring, Summer, Fall, Winter). Its selected season determines six separate RAW die-face options in Temperature and Current Conditions.
- Show Strange Weather and Duration controls disabled unless Current Conditions is face 6 (Strange). Preserve duplicate die faces.
- Apply is explicit; selections alone must not overwrite date records. Retire separate modal.
- Preserve original toolbar, chat, FX and saved date-specific records. Runtime verification remains required.

## 14. v0.2.5 FX presets and text sizing
- The GM's exported Radioactive Windstorm preset uses FXMaster embers, fog filter and oldfilm filter; Blood Rain uses red rain and clouds particles. Use the exported options verbatim while creating uniquely named module-owned effects through the existing WeatherEffects lifecycle; do not execute the macros' global replacement calls.
- Weather description and overlapping event text must wrap and expand vertically, including in compact/attached mode.
- v0.2.4 seasonal manual controls and date persistence passed CPR-Test checks; do not regress them. FX filter compatibility and cleanup require real Foundry testing.

## 15. v0.2.6 corrections
- Strange Weather rolls independently: 1d10 condition, 1d10 duration-column entry, then 1d6 duration amount. Preserve saved historical records. This is the GM-selected interpretation.
- Regeneration posts once; Clear and Heat Wave have no rain FX; remove only module-owned obsolete effects; format each active event on two lines.
- Blood Rain cloud speed is 0.5. Additional custom FX presets require their source macros to be available; do not invent settings.
- FXMaster cleanup and overlap require CPR-Test verification.

## 16. v0.2.7 controls, FX and workflow
- The single duration dropdown has ten 1d10 duration-column entries, including duplicates. Manual selection chooses the duration table row; final 1d6 is rolled invisibly when applying.
- Preserve custom FXMaster macro parameters and module-owned effect lifecycle. Never globally replace unrelated FXMaster effects.
- Active event name and started/duration text occupy separate block lines.
- The publishing workflow copies validated PROJECT_CONTRACT.md and module.json from the source archive to repository root only after a successful release.
- Validate calendar-driven FX cleanup and simultaneous strange events in CPR-Test; code tests are not runtime validation.

## 17. v0.3.0 consolidated rebuild (2026-12-04)
- **Rebased on the untouched Simple Weather v1.20.2 source** (recovered from its source map). All Night City changes are isolated in `src/weather/nightCityRules.mjs`, `nightCityEvents.mjs`, `nightCityFX.mjs`, plus edits to `WeatherApplication.ts`, `WeatherEffects.ts`, `weatherGeneration.ts`, `WeatherData.ts`, `ModuleSettings.ts`, `main.ts`.
- **FX ownership model:** every module effect is a scene flag key starting `swnc_` (v0.2.x `ncw-` keys are cleaned up). Each refresh compares the scene with the wanted set and removes/adds only those keys, serialized and coalesced. FXMaster's `switchParticleEffect` hook is never used: in 7.5.2 it ignores the name and toggles `core_<type>`, which caused the v0.2.7 back-to-back Light Rain toggle-off, Blood Rain revisit failure and leftover particles. The macros' global `updateParticleEffects`/`setFilters` calls are not used either.
- **Presets:** all ten exported macros are stored in `reference/fx-macros/` and tests require the presets to match them exactly (only Blood Rain cloud speed 0.5 differs, s.15). No macro was supplied for Light Rain (Light Rain/Sleet minus hail) or Acid Rain (Blood Rain tinted #70d75a); both are marked DERIVED. Clear, Flooding, Blackout, Cold Snap and Heat Wave remove all module effects.
- **Strange events:** stamped with start/end in-game timestamps when generated or applied; legacy records start at 00:00 of their date. Visuals and the "Active:" list follow the event window, so a 30-minute Ash Storm ends 30 minutes later. Ongoing events overlap the daily weather.
- **Calendar:** one `updateWorldTime` path using `timestampToDate` (full date incl. weekday). Startup no longer rolls from saved state, so reloading Foundry does not reroll or repost today.
- **Chat:** single original path (public/GM-only whisper, optional date header), Celsius-first; automatic for a newly generated date, explicit Regenerate and (from v0.3.3) Manual Apply.
- **Manual Apply** writes the current date's record (replacing it). Season selector Sync follows the calendar month; a fixed season changes which table is rolled.
- **Removed:** forecasts (code, settings, UI), climate/humidity/biome bar, hex-cell custom chat messages, and `runWeather()` (warns).
- **Build integrity:** `tools/build.mjs` (esbuild 0.28.1) stamps `scripts/index.js` with a SHA-256 of `src/`, `module.json` and `tsconfig.json`; tests fail on mismatch, and GitHub Actions rebuilds from `src/` and requires a byte-identical bundle.
- **Test harness:** `tests/harness/foundryMock.mjs` simulates Foundry 12 settings/hooks/scenes, Simple Calendar 2.4.18 and FXMaster 7.5.2's flag hooks, and runs the real bundle. It reproduces the v0.2.7 FX failures with the v0.2.7 bundle and passes with v0.3.0. **Simulation only:** it does not prove rendering, PIXI, the Simple Calendar UI or real FXMaster drawing; CPR-Test verification is still required.

### 18. v0.3.1 weather conditions (2026-12-05)
- **Form:** Cyberpunk RED `criticalInjury` items in the compendium **Night City Weather Conditions** (`weather-conditions`, Item, CPR only), modelled on the core Critical Injury exports, plus **Night City Weather Tables** (`weather-tables`): Blood Rain and Lightning Strikes, each 1d6 covering every face.
- **No settings.** Conditions add no world or client settings. Nothing is applied automatically; the GM decides who is affected.
- **Use:** drop an item on a token or actor sheet; one copy per actor; a GM-only chat prompt posts when one is added. Remove from the Token HUD (section 20) or the sheet's Critical Injuries list.
- **Penalties (REF and DEX skill checks, CPR skill bonus keys, always on):** Light Rain/Sleet -1, Heavy Rain/Sleet -2, Blood Rain -1, Ash Storm -2, Dust Storm -2, Inversion Smog -4, Deadly Thunderstorm -2, Cold Snap -2. Prompt only: Acid Rain, Radioactive Windstorm (On Fire from Pneuma Combat Tools), Heat Wave, Hot, Cold (Exposure). Reminders: Flooding, Blackout.
- **Armor penalty (CPR v0.92.4 source):** equipped armor's penalty is already a roll-time modifier on REF/DEX stat, skill and attack rolls, but never applied to MOVE and never an ActiveEffect. Items: **Armor Penalty: MOVE -1 / -2 / -4** (MOVE only) and **Armor Penalty Increase +1 / +2** (REF, DEX, MOVE; Hot / Heat Wave).
- **Verified ids:** Flashbang core_ammo.e8gDMbdK1oPKwhqW, Foreign Object core_critical-injuries-body.xTQ2T50UGNY8DrHl, Vial of Poison core_gear.gaGUmTGViuxZ4mqR, Vial of Biotoxin core_gear.tr7G2kdlPBTvyTON, Damaged Eye core_critical-injuries-head.qoegLCfpEOQifeZq, Damaged Ear core_critical-injuries-head.qRkCxq0KTuBnw2wj, Anti-Smog Mask core_gear.LTxStSIeRegbtZpd, Radiation Suit core_gear.88mkKO3YUWfSOGoD, Nasal Filters core_cyberware.1vcWKBzXQuBkJ3Dl, NCW DLC umbrellas and linings.
- **CPR-Test (v0.3.1):** compendiums empty (the repository's old workflow never compiled packs); no prompts with weather posts. Fixed in v0.3.2.

### 19. v0.3.2 corrections (2026-12-05)
- **Compendiums fill themselves** at GM load (`src/conditions/packSeeder.ts`): fixed `_id`s (keepId), a content hash in `flags.simple-weather-night-city.hash` decides what is stale, unknown documents are removed, locked packs are unlocked for the write and relocked. No release.yml change required.
- **Weather prompts:** every weather post is followed by a GM-only message with the rules for the day's condition, its temperature band (Hot/Cold unless Heat Wave/Cold Snap covers it) and other running strange events (marked ongoing), each with a draggable `@UUID` link. Clear/Overcast with nothing running: no prompt.
- **CPR-Test (v0.3.2), GM report:** compendiums filled (20 items, 2 tables); weather reminder posted; Inversion Smog −4 applied to Handgun; Blood Rain d6 roll and table link worked; Armor Penalty: MOVE −2 lowered MOVE. **Failed:** the condition did not appear in the Token HUD (Pneuma Combat Tools' grouped status tray). Also requested: DVs and one-click check requests in prompts, Manual Apply posting to chat, and a way to end a strange event early.
- **Publishing note:** a second upload during a run made the publish job's manifest push fail (non-fast-forward) after the release itself was created; the root module.json was then synced by hand.

### 20. v0.3.3 corrections (2026-12-05)
- **Token HUD (cause found in Pneuma Combat Tools 1.0.6 source):** Pneuma's grouped status tray removes every status it doesn't know (`groupStatusHUD`: statuses missing from its configured list are deleted from the tray). The conditions are therefore **no longer registered in CONFIG.statusEffects**; instead the module adds its own **Night City Weather** group to the tray after all other HUD handlers (queued), using Pneuma's group styling when present and the core tray otherwise. Clicking an icon adds or removes the condition item directly (no core or Pneuma toggle involved); active state comes from the actor's items. The item's effect keeps its `swnc-` status, so the token still shows the icon. Pneuma's settings are not modified.
- **Check requests:** Blood Rain (biotoxin, **DV15**), Ash Storm and Inversion Smog (poison, DV13) and the Lightning Strikes close strike (flashbang, DV15) carry **Request DV## Resist Torture/Drugs** buttons in GM prompts and in drawn table results (never in item descriptions). The button (GM only) posts a public card; each player clicks **Roll Resist Torture/Drugs** to roll their controlled token's (or assigned) character through Cyberpunk RED's own roll dialog and roll card, followed by a result line "total vs DV: Success/Failure". Success means beating the DV (total > DV), as in Pneuma Combat Tools. Damage is never applied automatically.
- **Manual Apply** (Apply Night City Weather) now posts the weather and the GM reminder like newly rolled weather.
- **End event early:** GM-only **X** on each "Active:" line sets that event's end to the current in-game time (`endedEarly: true`); the record and history are kept, effects and the Active line clear, and times before the new end still show it.
- **Module API** (`game.modules.get('simple-weather-night-city').api`): `requestCheck(id)`, `rollCheck(id)`, `toggleCondition(actor, key)`, `hudEntries(actor)`, `endStrangeEvent(dateKey)`, plus `regenerate()`.
- **Workflow:** the publish step rebases onto main and retries the manifest push (only effective once the repository's workflow file is replaced with this release.yml).
- **Verification:** 77 automated tests, including the 0.3.2 source rebuilt byte-identical to the published build (source hash 2e845aeb…) before these changes. **Not yet tested in Foundry:** the HUD group inside Pneuma's tray, CPR's roll dialog/card from the check button, and chat button rendering.
