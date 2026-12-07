# PROJECT CONTRACT: Simple Weather: Night City Edition

**Updated: 2026-12-07 (v0.3.12)**  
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
- No automatic actor damage or automatic application of conditions: damage and injuries are applied only by an explicit chat button. The GM applies weather conditions manually (sections 18-21); their skill penalties then apply automatically. Chat may show concise GM mechanical reminders and DLC references; do not reproduce protected DLC prose.

## 3. Calendar, history and user workflow

The same Foundry world hosts **two weekly gaming groups**. The GM frequently jumps between dates.

- Generate weather **once per previously unrecorded in-game date**. Revisit restores the exact original result; never reroll automatically.
- Persist weather and ongoing strange events across Foundry restarts and across calendar jumps.
- Separate **Pause Generation** (no new rolls, saved dates may restore) from **Freeze Display** (display and FX remain unchanged while dates move).
- Keep manual regeneration and manual overrides. Avoid data loss and migrate existing records from the previous `simple-weather-night-city` beta settings (`records` and/or `nightCityRecords`) without silently overwriting newer entries.
- Automatically post a Celsius-first chat announcement when a new date is generated, on Regenerate, on Apply Night City Weather (v0.3.3), and when a scheduled Strange Weather event starts (v0.3.4); never repost merely for revisiting an existing date.
- Handle rapid date changes and multiple calendar hooks without duplicate rolls, lost latest-date updates, or duplicate chat posts.
- Preserve original player-facing functionality and settings wherever practical.

## 4. Visual effects and sounds

- **Reuse and extend original Simple Weather's FXMaster and sound integration** instead of creating an unrelated effects manager.
- Per-scene Night City FX opt-in belongs **once on the Scene Configuration Ambience tab**, not repeated across tabs. Keep the global Off mode.
- Render all weather effects **below tokens** (v0.3.4: no exceptions, including the macros that had layers above). Cloud layers move at speed 0.5 or more.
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
- **Chat:** single original path (public/GM-only whisper, optional date header), Celsius-first; automatic for a newly generated date, explicit Regenerate, Manual Apply (v0.3.3) and scheduled strange-event starts (v0.3.4).
- **Manual Apply** writes the current date's record (replacing it). Season selector Sync follows the calendar month; a fixed season changes which table is rolled.
- **Removed:** forecasts (code, settings, UI), climate/humidity/biome bar, hex-cell custom chat messages, and `runWeather()` (warns).
- **Build integrity:** `tools/build.mjs` (esbuild 0.28.1) stamps `scripts/index.js` with a SHA-256 of `src/`, `module.json` and `tsconfig.json`; tests fail on mismatch, and GitHub Actions rebuilds from `src/` and requires a byte-identical bundle.
- **Test harness:** `tests/harness/foundryMock.mjs` simulates Foundry 12 settings/hooks/scenes, Simple Calendar 2.4.18 and FXMaster 7.5.2's flag hooks, and runs the real bundle. It reproduces the v0.2.7 FX failures with the v0.2.7 bundle and passes with v0.3.0. **Simulation only:** it does not prove rendering, PIXI, the Simple Calendar UI or real FXMaster drawing; CPR-Test verification is still required.

### 18. v0.3.1 weather conditions (2026-12-05)
- **Form:** Cyberpunk RED `criticalInjury` items in the compendium **Night City Weather Conditions** (`weather-conditions`, Item, CPR only), modelled on the core Critical Injury exports, plus **Night City Weather Tables** (`weather-tables`): Blood Rain and Lightning Strikes, each 1d6 covering every face.
- **No settings** for conditions. Nothing is applied automatically; the GM decides who is affected.
- **Use:** drop an item on a token or actor sheet; one copy per actor; a GM-only chat prompt posts when one is added. Remove from the Token HUD (section 20) or the sheet's Critical Injuries list.
- **Penalties (REF and DEX skill checks, CPR skill bonus keys, always on):** Light Rain/Sleet -1, Heavy Rain/Sleet -2, Blood Rain -1, Ash Storm -2, Dust Storm -2, Inversion Smog -4, Deadly Thunderstorm -2, Cold Snap -2. Prompt only: Acid Rain, Radioactive Windstorm (On Fire from Pneuma Combat Tools), Heat Wave, Hot, Cold (Exposure). Reminders: Flooding, Blackout.
- **Armor penalty (CPR v0.92.4 source):** equipped armor's penalty is already a roll-time modifier on REF/DEX stat, skill and attack rolls, but never applied to MOVE and never an ActiveEffect. Items: **Armor Penalty: MOVE -1 / -2 / -4** and **Armor Penalty Increase +1 / +2**.
- **Verified ids:** Flashbang core_ammo.e8gDMbdK1oPKwhqW, Foreign Object core_critical-injuries-body.xTQ2T50UGNY8DrHl, Vial of Poison core_gear.gaGUmTGViuxZ4mqR, Vial of Biotoxin core_gear.tr7G2kdlPBTvyTON, Damaged Eye core_critical-injuries-head.qoegLCfpEOQifeZq, Damaged Ear core_critical-injuries-head.qRkCxq0KTuBnw2wj, Anti-Smog Mask core_gear.LTxStSIeRegbtZpd, Radiation Suit core_gear.88mkKO3YUWfSOGoD, Nasal Filters core_cyberware.1vcWKBzXQuBkJ3Dl, NCW DLC umbrellas and linings.

### 19. v0.3.2 (2026-12-05)
- **Compendiums fill themselves** at GM load (`src/conditions/packSeeder.ts`): fixed `_id`s, content hash in `flags.simple-weather-night-city.hash`, unknown documents removed, locked packs unlocked for the write and relocked.
- **Weather prompts:** every weather post is followed by a GM-only message with the rules for the day's condition, its temperature band (Hot/Cold unless Heat Wave/Cold Snap covers it) and running strange events, each with a draggable `@UUID` link.

### 20. v0.3.3 (2026-12-05)
- **Token HUD:** Pneuma Combat Tools' grouped tray removes statuses it doesn't know, so the conditions are not registered in CONFIG.statusEffects; the module adds its own **Night City Weather** group (after other HUD handlers) whose icons add/remove the condition item directly.
- **Check requests:** GM button posts a public card; players roll their own character's skill through CPR's roll dialog; result line total vs DV (success = beat the DV). DVs: biotoxin 15, poison 13, flashbang 15.
- **Manual Apply** posts like newly rolled weather. **End event early:** GM-only X on each "Active:" line.
- **CPR-Test (v0.3.3), GM report:** HUD group, check request, Blood Rain DV, Manual Apply post and End early all **passed**.

### 21. v0.3.4 (2026-12-05)
- **Scheduled Strange Weather (GM design):** each day's weather is pre-rolled when the date is first reached. Strange Weather lasting minutes or hours starts at a rolled hour of that day (**1d24 - 1**, 00:00-23:00); day-long events start at 00:00. Until the start, the public post and the window say only "Strange Weather" (GM window and GM reminder show the condition and start time). When the in-game time reaches the start, the module posts "Strange Weather begins: <condition>, lasts <duration>" with the GM reminder, and FX and sound follow the event window. Each event is announced once (`strange.announced`); an event the clock jumps past entirely is marked without a post. Records from earlier versions count as announced. Manual Apply and the end-early X are unchanged (manual events start immediately). Regenerate rolls the day the same way as a new date.
- **Damage from chat:** a failed poison/biotoxin check offers **Roll 2d6/3d6** (damage card with ⚡ Apply to <character> / Apply to selected token(s)): straight to HP, armor doesn't apply. Lightning close strike: **Roll 6d6 lightning damage**, applied through Cyberpunk RED's own `_applyDamage` (body, armor SP applies, ablates by 1). A failed flashbang check offers **Apply Damaged Eye + Damaged Ear** (CPR compendium items, not duplicated). A GM-only summary line records HP before/after. Only owners (or the GM) can apply.
- **Table buttons:** chat prompts and reminders roll the module's Blood Rain / Lightning Strikes tables directly (draw posts the result with its buttons). Item descriptions keep a link, since buttons only work in chat.
- **FX:** every effect below tokens (Heavy Rain/Sleet snowstorm, Inversion Smog fog, Dust Storm fog changed); cloud layers at speed 0.5 or more (Light/Heavy Rain/Sleet clouds 0.1 -> 0.5). Hot-weather FX: see section 22.
- **Audio:** sounds ship inside this module (paths were `modules/simple-weather/...`, which only worked with upstream Simple Weather installed); playlist renamed **Simple Weather: NC Edition** and set to simultaneous; per-condition layers: Cold Snap Snow 30; Dust Storm HeavyWind 30 + Snow 20; Ash Storm HeavyWind 30 + Snow 20 + WildFire 20; Radioactive Windstorm HeavyWind 30 + Geiger 20 (`sounds/geigercounter.mp3`, supplied by the GM); Deadly Thunderstorm Thunder 30 + Rain 30 + RainThunder 30; others unchanged at 30. Overlapping conditions keep the louder level per track. Tracks start, change and stop with the weather. The client **Volume** setting is a master (default 30 = the levels above); the old default 0.5 (on a 0-100 scale, practically silent) is migrated to 30.
- **Workflow:** release checks icons, Geiger and upstream sounds in the ZIP; publish rebases and retries the manifest push (requires replacing the repository's workflow file).
- **Verification:** 86 automated tests (simulated Foundry). **Not yet tested in Foundry:** scheduled announcements in a real session, chat buttons, CPR `_applyDamage` from the module, table draws, simultaneous playlist playback and volumes.

### 22. v0.3.5 (2026-12-05)
- **Heat shimmer:** the GM's exported *Hot Temperature Heat Wave* macro (FXMaster `underwater` filter, speed 24, scale 17, below tokens; stored in `reference/fx-macros/hot-temperature-heat-wave.json`) is used for **Heat Wave** (while its event runs) and for any day whose rolled temperature band is **Hot**. Never applied twice: the Hot band is skipped while Heat Wave is active.
- **Geiger counter sound** is not shipped in the source or release ZIP (the GM reported the source ZIP was too large for GitHub with it). It is read from **`Data/assets/simple-weather-nc/geigercounter.mp3`**, outside the module folder so module updates never remove it; the GM uploads it once with Foundry's file browser. Without the file, only that accent track is silent. The upstream Simple Weather `.ogg` files are still restored into the release by GitHub Actions.
- **Playlist:** ours is renamed **Simple Weather: NC Edition**; duplicate playlists created by earlier builds of this module (flagged with its id) are deleted, keeping one. The upstream module's own "Simple Weather" playlist is never touched.
- **Verification:** 88 automated tests (simulated Foundry). Not yet tested in Foundry: the shimmer filter on a real scene, and the Geiger track loading from `assets/`.

#### 23. v0.3.6 (2026-12-05)
- **CPR-Test (v0.3.5), GM report:** heat shimmer passed; Strange Weather scheduling passed (no sound); poison damage applied; flashbang injuries applied. **Failed:** every track started at volume 0 (Light Rain, Acid Rain, Radioactive Windstorm; fixed by hand); lightning apply threw `damageReductionRole` (CPR `_applyDamage` needs options the module didn't pass); console `PlaylistSound#_createSound until after game audio is unlocked`; the GM's pending-event text overlapped the chat/regenerate icons. The "message channel closed" console error comes from a browser extension, not Foundry.
- **Audio:** playlist changes wait until the browser has unlocked audio (first click), then apply; tracks are created and started with `fade: 0`; a missing or near-zero Volume setting counts as the default 30 instead of scaling every track to silence. Each change logs the tracks and volumes to the console; `game.modules.get('simple-weather-night-city').api.soundReport()` lists them.
- **One card per check (GM request):** the public card holds the DV and failure text, a **Roll** button for players (each player rolls their own character through CPR's roll dialog; repeatable for any number of characters; a re-roll replaces that character's row until damage is applied), every result (total vs DV, d10 shown), and per failed row the GM-only **Roll damage** button, the rolled damage with dice, **Apply to <character>** and **Apply to selected** (repeatable), and **Undo** per application (HP restored, ablation restored). Flashbang rows: **Apply Damaged Eye + Damaged Ear** with Undo (removes the created items). Players send results to the active GM over the module socket (`module.json` `socket: true`); only the GM writes the card. Card state lives in `flags.simple-weather-night-city.card`.
- **Lightning:** the close-strike button posts a damage card (apply to selected, undo). Body damage no longer calls CPR `_applyDamage`: the highest equipped body SP (`_getArmorValue('sp','body')`) stops that much; if any gets through, body armor ablates by 1 (`_ablateArmor('body', 1)`); undo reverses both.
- **Window:** the pending Strange Weather detail moves to its own GM-only line under the description ("Upcoming: Dust Storm at 16:00 (30 minutes)"); the description keeps clear of the chat/regenerate icons.
- **Verification:** 89 automated tests (simulated Foundry, including a socket round trip and the locked-audio case). Not yet tested in Foundry.

#### 24. v0.3.7 (2026-12-05)
- **CPR-Test (v0.3.6), GM report:** check card, lightning damage/undo and the upcoming-event line passed. Audio was silent because the client Volume setting was 1 (the old 0.5 default, rounded by Foundry); setting it to 30 fixed it. The startup migration now also moves 1 to 30.
- **Attached mode** (setting "Attach to Simple Calendar"): the weather window is no longer a Simple Calendar side panel. It is its own element, fixed directly **below** the Simple Calendar window (`#fsc-if`), same left edge and width, following it when moved, resized, switched between compact/full, or closed (hidden while closed). Shown by default; Simple Calendar's weather button still toggles it.
- **Look:** Simple Calendar 2.4.18 **Dark** theme colours (app #0D1A22, header #162B39, section #1A3344, inputs #495057, accent #E1B438, primary #275982), applied always.
- **Pause updates** moved from the manual bar to a GM footer at the bottom of the window.
- **Compact strip:** a toolbar button (everyone) collapses the window to one line like Simple Calendar's compact view: condition icon, temperature and condition (pending Strange Weather shows only "Strange Weather"), plus active events. Double-click expands it. Per client (stored in the client display options; no new setting). Unattached, a grip drags it.
- **Verification:** 92 automated tests (simulated Foundry, including attached positioning with stand-in elements). Not yet tested in Foundry: real layout, Simple Calendar dragging/resizing, theme appearance.

#### 25. v0.3.8 (2026-12-06)
- **CPR-Test (v0.3.7), GM report:** attached position, theme/footer and compact strip passed.
- **Setting labels:** the two Night City world settings showed as "swr.Night City: ..." because every label went through the translation helper (which prefixes `swr.`). Plain-text labels are now shown as written: **Freeze displayed weather** and **Overcast fog effect**. Both are still in use (Freeze: date changes don't change weather or FX; Overcast fog: the GM's Overcast preset).
- **Condition names:** items, effects, Token HUD entries, chat prompts and reminders use the condition name alone ("Deadly Thunderstorm", not "Night City: Deadly Thunderstorm"). Item and table ids are unchanged; the compendium re-seeds itself (content hash changed). Copies already on actors (world actors and unlinked tokens in every scene) are renamed once by the active GM at load, effects included.
- **Compact default:** a client that has never chosen starts compact if it's a player and expanded if it's the GM (decided at ready; `game.user` isn't available during init). Choices are still remembered per client.
- **Cross-client display plan (no code):** Simple Calendar's open-on-load / open-compact / remember-position settings are client settings shown in Configure Settings, so the GM can lock them for every player with the **Force Client Settings** module (already installed); this module's attach/display settings are world settings. SmallTime's visibility is per scene (Scene Config) with a world default, and is pinned above the Players list by default.
- **Verification:** 96 automated tests.

#### 26. v0.3.9 (2026-12-06)
- **CPR-Test (v0.3.8), GM report:** condition rename, forced player compact view and close/reopen passed. Player compact calendar opened mid-screen.
- **Start position:** when a client first renders Simple Calendar in compact view each login (attached mode), the module places it in the bottom-right of the play area: right edge 10 px left of the sidebar, bottom edge 10 px above the weather strip. Users can drag it afterwards. If the client has Simple Calendar's "Remember compact position" on, the module places it only once ever (`displayOptions.compactPlaced`) and then leaves the remembered position alone.
- **Light Rain/Sleet hail:** hail particles only at 4 °C or colder (`HAIL_MAX_CELSIUS`); warmer Light Rain/Sleet days use the Light Rain preset (clouds and rain, same sound). Heavy Rain/Sleet is unchanged.
- **Verification:** 98 automated tests. Not yet tested in Foundry: the start position on real screens and sidebar states.

#### 27. v0.3.10 (2026-12-06)
- **Heavy Rain/Sleet hail/snow:** same 4 °C rule as Light Rain/Sleet: above 4 °C the derived preset *Heavy Rain/Sleet (warm)* is shown (the GM's macro without its hail and snowstorm layers: clouds, rain, fog filter; HeavyRain sound).
- **Heavy Rain/Sleet FX not appearing on Manual Apply (GM report):** the manual path was re-tested in simulation (winter table, face 5, Apply) and writes all FX keys; no code fault found. A console diagnostic was added: `game.modules.get('simple-weather-night-city').api.fxReport()` lists the wanted conditions/keys and the keys actually on the scene. Heavy Rain/Sleet exists only in the Winter table (select Winter in the season bar).
- **Window layout (GM design):** top to bottom: toolbar (compact/season/manual/FX buttons), season selection, manual selectors, Apply Night City Weather, current weather display, Pause updates.
- **Verification:** 101 automated tests. Not yet tested in Foundry.

##### 28. v0.3.11 (2026-12-07)
- **CPR-Test (v0.3.9-0.3.10), GM report:** window layout, cold/warm Heavy Rain/Sleet, cold Light Rain/Sleet hail, player login position, single NC Edition playlist and Geiger counter passed. The v0.3.10 "Heavy Rain/Sleet FX missing" report was the FX toggle being off (fxActive false), not a fault.
- **FX (GM macros, reference/fx-macros/heavy-rain.json and light-rain.json):** Heavy Rain/Sleet above 4 °C uses the Heavy Rain particles (rain only) and keeps the sleet preset's fog filter. Light Rain (and Light Rain/Sleet above 4 °C) uses the GM's Light Rain macro; its cloud speed 0.3 is raised to 0.5 by the minimum cloud speed rule (v0.3.4). Other presets unchanged.
- **Compact GM reminders:** no "Night City Weather: GM reminders" header; each condition is a block with a small bold underlined heading, the draggable item link and penalty on one line ("-2 REF/DEX checks"), brief rules and the roll/request buttons. Rulebook page references and protective-gear/mitigation notes are removed from reminders, the condition-added prompt, roll-table results and check cards (CHECKS notes empty). Item descriptions keep the full reference text.
- **Verification:** 104 automated tests. Not yet tested in Foundry: reminder appearance in chat.

##### 29. v0.3.12 cleanup (2026-12-07)
- **CPR-Test (v0.3.11), GM report:** warm Light Rain/Sleet, warm Heavy Rain/Sleet, compact reminders and mitigation-free check card passed.
- **Code review (GM request) outcome:** no conflicts with the GM's module list found (no method wrapping; hooks only; only `swnc_` FXMaster keys are ever removed). Changes in this release:
  - **Removed upstream leftovers:** hex-flower weather tables and effects (`weatherMap.ts`, `effectsMap.ts`, `manualWeather.ts`, `Forecast.ts`), biome/climate/humidity selections, unused settings (`biome`, `climate`, `humidity`, `customChatMessages`, `activeFXMParticleEffects`, `activeFXMFilterEffects`), unused Simple Calendar side-panel constants and CSS. Bundle about 224 KB to 154 KB. Saved values of removed settings stay in the world database unused (harmless).
  - **Volume repair runs once per client** (`displayOptions.volumeFixed`); a deliberate 0 or 1 is no longer reset at login.
  - **World migrations run once per module version** (`previousVersion`): legacy record merge and the v0.3.8 condition rename (was every load).
  - **Test hook removed from the live module** (`__ncwCardAction`); tests use a module export instead.
  - **Player check rolls with no GM online** are refused with a warning instead of being lost.
  - **Sound settings labelled honestly:** "Play weather sounds? (GM)" and "Weather volume (GM)"; players use the Environment slider (the playlist is driven by the GM's client).
  - **module.json:** minimum Foundry 12; authors list this edition and credits the original author; readme/bugs/changelog point to this repository (licence still links to upstream for attribution).
- **GM setting advice (no code):** untick "Store weather in Simple Calendar?" (the module keeps its own date records; the option rewrites a Simple Calendar note on every date change). Use "Enable/disable FX by scene?" for interiors.
- **Verification:** 108 automated tests. Not yet tested in Foundry.
