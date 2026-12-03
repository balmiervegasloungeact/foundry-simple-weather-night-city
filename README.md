# Simple Weather: Night City Edition (V12 beta)

Unofficial, independently adapted module using the Night City Weather DLC tables and a lightweight weather UI. This is a **beta requiring live Foundry V12.343 testing**, not a tested replacement for Simple Weather.

## Install
Extract the ZIP into `Data/modules/simple-weather-night-city/` (the module.json must be at the root of that directory), restart Foundry, enable Simple Calendar and this module in the world. Disable original Simple Weather to avoid competing calendar hooks.

## Usage
The weather window opens automatically. For macros, use `game.nightCityWeather.open()`, `game.nightCityWeather.reroll()`, or `game.nightCityWeather.sync()`. Controls: pause generation, freeze display, regenerate date, manual weather, post to chat. The date records are stored in a world setting. No forecasts.

## Caveats
- Gregorian month mapping (1..12) assumed; custom Simple Calendar month numbering needs validation.
- Strange weather duration is rolled as stated in DLC, but duration expiry and concurrent conditions are not automatically simulated.
- FX mapping uses only native Foundry rain/snow, optional and OFF by default. Unmapped conditions retain their text result.
- Sound playback is not implemented.
- Simple Weather UI and original weather engine are NOT retained; this is an independent initial implementation using selected original assets.
- Weather record storage uses world settings; large histories may eventually need migration to a journal/compendium.
- The module has not been run inside Foundry V12.343; test in a backup world.

## Attribution
Based on concepts and the original Simple Weather workflow by Dov Rosenberg; artwork from TheFlatline Night City Weather Generator (game-icons.net CC BY 3.0). Night City Weather tables are from R. Talsorian Games' free DLC. Unofficial fan content, not endorsed by R. Talsorian Games. Review original licenses before public redistribution. No official DLC descriptive/mechanical prose is included.
