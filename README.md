# Night City Weather v0.1.4-beta

Built from the uploaded v0.1.2 archive, carrying forward v0.1.3 fixes.

- FXMaster particles and filters based on original Simple Weather architecture; uses unique `ncw-` names and only removes its own effects.
- World setting **Weather visual effects engine** defaults Off. Select FXMaster; then enable **Night City Weather FX** for each scene in Scene Configuration.
- Rain, heavy rain, sleet, overcast, smog, ash/dust, acid/blood rain and thunderstorm presets. FXMaster effect types/options are based on original source and require testing against your installed FXMaster version.
- Strange Weather and duration dropdowns disabled unless condition 6 is selected.
- Celsius-first chat; newly generated dates auto-announce once. Previously recorded dates do not announce. GM mechanical reminders are guidance, not verbatim DLC rules.
- Existing saved weather records retained; correct human-readable event origin dates.

## Test limitations
This is untested in a running Foundry instance. FXMaster version compatibility, exact particle options, scene config injection and cleanup need validation in CPR-Test. Effects may require manually clearing after a failure. Do not enable in production until validated. Native scene weather is not modified by this build. No automatic actor mechanical effects.

## Release
Publish GitHub tag `0.1.4-beta`, attach `simple-weather-night-city.zip` and `module.json`; update root main-branch `module.json` for future update detection.
