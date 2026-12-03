# Simple Weather: Night City Edition 0.1.3-beta

Foundry V12.343 / Simple Calendar 2.4.18 beta. **Test in CPR-Test first.**

## Changes from 0.1.2
- Correct human-readable strange-event start dates (internal date keys remain zero-based for compatibility).
- Auto-chat announcement when a **new date** receives generated weather. Restoring existing dates never posts. Manual rerolls and manual overrides do not auto-post; use Post to Chat.
- Chat includes Celsius-first weather, overlapping active strange events, and **GM-facing rules reminders**. No copyrighted DLC mechanics or full text reproduced; consult the DLC for exact mechanical effects.
- Optional V12 native rain/snow mapping, including currently active strange events. No FXMaster adapter yet. Unmapped conditions leave scene weather unchanged.
- Existing history and module ID unchanged.

## Settings
- Announce newly generated weather in chat: ON by default.
- Use native Foundry scene weather effects: OFF by default. Enabling can change scene weather. Disable when testing other FX modules.
- Pause automatic weather generation / Freeze display: retained.

## Known limitations
- No automatic mechanical effects on actors.
- Scene visual mapping limited to native rain/snow. Native scene effects may remain after weather stops; reset manually if needed.
- Strange-event time coverage is calculated from the start of the calendar date; sub-day precision is not yet modeled.
- Auto announcements occur only when a date is first generated; existing weather is never reposted on revisit.
- The module has not been run inside Foundry in this environment. Check console and test in a backup world.

## Release
Publish tag `0.1.3-beta`; attach `simple-weather-night-city.zip` and `module.json`. Keep repository root `module.json` on main updated to match the release for stable update detection.

Unofficial fan content, not endorsed by R. Talsorian Games.
