# PROJECT CONTRACT: Simple Weather: Night City Edition

**This file is the source of truth for future development.** Read it before changing any code.

## Non-negotiable architecture
1. This is a genuine fork of **Simple Weather v1.20.2**, not a replacement UI or a new standalone weather app.
2. Preserve its existing WeatherApplication, templates, FXMaster/Foundry effects manager, sounds, chat integration, player view, scene settings, keyboard controls, weather history and calendar integration wherever possible.
3. Replace only the biome/hex-flower/climate-based **weather generation and mappings** with official Cyberpunk RED *Night City Weather* DLC tables. The DLC is authoritative; do not add non-RAW random transitions.
4. Remove forecasts and all forecast UI and calculations.
5. Preserve Foundry V12.343, Simple Calendar 2.4.18, FXMaster 7.5.2 compatibility.
6. Existing tested behaviours: weather persistent by calendar date, no reroll on revisit, independent pause generation and freeze display, seasonal manual dropdowns, Celsius-first, automatic chat on first generation only, no duplicate announcements, active overlapping strange-weather events, manual overrides, and GM mechanical reminders in chat.
7. Per-scene FX opt-in on Ambience tab only. FX below tokens. Do not overwrite manually configured effects. Remove only effects the module created. No FX for Overcast. Lightning infrequent.
8. Keep module ID `simple-weather-night-city`, release ZIP `simple-weather-night-city.zip`, stable manifest in repository main branch. Preserve prior saved records when migrating.
9. Do not publish or claim Foundry compatibility without testing in CPR-Test. The current v0.1.4 beta is a **reference prototype only**, not the foundation.
10. No automated actor damage or conditions. Mechanical notes may be posted to chat, with DLC page references.

## Reference archives
- Simple Weather 1.20.2: `sw1.20.2-module.txt` (ZIP renamed TXT)
- Simple Calendar 2.4.18: `simple-calendar-v2.4.18.txt`
- FXMaster 7.5.2: `FXMaster-7.5.2.txt`
- Night City Weather DLC: `RTG-CPR-NightCityWeather.pdf`
- Prior custom beta, when needed for migration comparisons: latest `simple-weather-night-city.zip`.

## Workflow gates
A. Audit source architecture and license; identify exact existing functions to modify.
B. Fork original code and UI intact, establish no-conflict module ID, baseline tests.
C. Replace weather generator and condition mappings with exact RAW rolls; remove forecasts.
D. Integrate persistence, pause/freeze, strange-event duration and chat; migrate prior data.
E. Extend original FX/sounds/scene settings with Night City conditions; verify cleanup and below-token layering.
F. Test in CPR-Test: date jumps, restart, pause, freeze, scene switching, FX cleanup, player view, sound, chat, and installation/update. Only then publish a beta release.

## Known architectural findings
- Original `WeatherApplication.updateDateTime()` already supports weather history in Simple Calendar notes, and `manualPauseToggle()` already exists.
- Original `WeatherEffects.ts` uses FXMaster `fxmaster.switchParticleEffect` and filter APIs, and tracks effect names for cleanup.
- Original `weatherGeneration.ts` owns the biome generation; `effectsMap.ts` maps visuals; `weather-dialog.hbs` owns original UI.
- Original code includes forecast paths in `WeatherApplication.ts`, `weatherGeneration.ts` and template.
- Simple Calendar v2.4.18 uses `SimpleCalendar.api.currentDateTime()` with zero-based month/day indexes. Original Simple Weather also calls `timestampToDate()`.
- Strange weather can overlap with another current condition per DLC; do not suppress daily weather.

## Release safety
Do not package `upstream-simple-weather-1.20.2` unchanged as Night City Edition; it still uses the old rules and old module identity. This bundle is a **source baseline**, not an installable release.

## Development pace and release policy (user priority)
- **Optimize for fewer user testing and publishing cycles.** Do more implementation, code review, static checks, and integration verification before handing off a release. Do not split closely related fixes into successive tiny versions.
- **Batch related features and fixes into substantial milestones.** Fix multiple bugs in one release whenever practical. The user is comfortable testing several fixes together.
- **Single-user private-use workflow.** Do not require pre-release designation, public rollout, semantic-version ceremony, or repeated GitHub publishing. Normal releases are fine.
- **User time is scarce.** Prefer one comprehensive test checklist after a substantial build, not one or two tiny tests followed by another upload. Ask for screenshots/logs only when they diagnose a concrete blocker.
- **Assistant-side verification first.** Perform source inspection, syntax validation, packaging checks, targeted tests and compatibility analysis before asking the user to install. Do not represent static validation as a Foundry runtime test.
- **Use GitHub as source of truth.** Publish the complete source and a stable main-branch manifest. Deliver one consistently named `simple-weather-night-city.zip` and `module.json` when ready. Avoid asking for repeated reference uploads unless missing or changed.
- **Avoid premature releases.** Keep the previous working version installed while developing; deliver a release candidate only after the complete intended batch is implemented. If runtime bugs remain, collect them and fix together when feasible.
- **Safety is not optional.** Preserve backups, saved world settings, upstream attribution and test-world validation; speed means reducing churn, not skipping critical checks.
