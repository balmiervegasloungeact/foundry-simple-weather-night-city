# Night City Weather 0.1.2-beta

Foundry 12.343 + Simple Calendar 2.4.18 beta. Separate daily conditions and active strange-weather event display. Date records from earlier betas retained under the same world setting.

## Features
- Official DLC seasonal 1d6 temperature and 1d6 condition tables, 1d10 strange table, 1d6 durations.
- Seasonal manual dropdowns, Celsius-first display.
- Persistent weather by date, pause and freeze controls, manual rerolls and chat.
- Active strange events derived from their recorded start and duration, shown alongside independently generated daily weather.
- Optional native scene rain/sleet effects, OFF by default.

## Important beta limitations
- Event coverage is calculated at the beginning of each in-game day, so hour/minute events may not show on later dates; exact intra-day duration and cross-midnight tracking require further testing.
- Day duration calculation assumes 24-hour days. The calendar's custom day length is not yet considered.
- Earlier v0.1.1 records may contain strange weather with no automatic event propagation, but are read as event origins where possible.
- A previously recorded daily result is never overwritten automatically by a strange event.
- Native scene weather is basic; no FXMaster adapter yet. No automated character mechanical penalties, since effects depend on circumstances and equipment.
- Test in a backed-up world.

## GitHub update workflow
For seamless future updates, keep the newest `module.json` at the **root of the repository's main branch**. The manifest URL is a stable raw GitHub URL, while the `download` URL points to this tagged ZIP. Attach `simple-weather-night-city.zip` to release tag `0.1.2-beta`. For users installed from earlier prerelease manifest URLs, perform one manual reinstall/update using the stable manifest.

Unofficial fan-made module; not endorsed by R. Talsorian Games. Original DLC prose is not redistributed.
