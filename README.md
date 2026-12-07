# Simple Weather: Night City Edition

A fork of [Simple Weather](https://github.com/dovrosenberg/foundry-simple-weather) for **Cyberpunk RED**. It replaces the original weather generator with the **Night City Weather** DLC tables, and adds visual effects, sound, Strange Weather events and token conditions.

## Requirements

| | Version |
|---|---|
| Foundry VTT | 12 (verified 12.343) |
| Cyberpunk RED Core system | v0.92.4 |
| Simple Calendar | 2.4.18 (required) |
| FXMaster | 7.5.2 (optional, for visual effects) |
| Pneuma Combat Tools | optional, for the On Fire conditions used by Radioactive Windstorm |

The rules text is summarised. You'll need the Night City Weather DLC for the full rules.

## Install

1. In Foundry, go to **Setup → Add-on Modules → Install Module**.
2. Paste this manifest URL and click **Install**:
   ```
   https://raw.githubusercontent.com/balmiervegasloungeact/foundry-simple-weather-night-city/main/module.json
   ```
3. Enable **Simple Weather: Night City Edition** and **Simple Calendar** in your world.

Don't run the original Simple Weather module alongside this one.

### Geiger counter sound (optional, one time)
The Radioactive Windstorm Geiger counter sound isn't included in the module. Upload `geigercounter.mp3` with Foundry's file browser to:
```
Data/assets/simple-weather-nc/geigercounter.mp3
```
Without it, only that sound is silent.

## Recommended settings

- **Attach to Simple Calendar?**: on. The weather sits below the calendar.
- **Display special effects?**: FXMaster.
- **Store weather in Simple Calendar?**: off. The module keeps its own records.
- **Enable/disable FX by scene?**: on, if you want effects off on indoor scenes. Then untick **FX on** in each indoor scene's settings.
- **Same view for every player:** use **Force Client Settings** to lock these Simple Calendar settings for everyone: *Open on load* on, *Open in compact view* on, *Remember compact position* off. Players then start with the compact calendar and weather strip in the bottom-right corner.

## Using it

### Weather
- Each in-game day is rolled once, when the calendar first reaches it. Revisiting a date restores the same weather without posting again.
- **Strange Weather** that lasts minutes or hours starts at a random hour of the day. Until then, players only see "Strange Weather". When it starts, chat announces it and the effects and sound begin.
- **GM window**, top to bottom: toolbar buttons, season, manual selectors, **Apply Night City Weather**, current weather, **Pause updates?**
- Click the **X** on an "Active:" line to end a Strange event early.
- The **compress** button collapses the window to one line. Double-click the line to expand it again.

### Conditions
- The **Night City Weather Conditions** compendium fills itself the first time the GM loads the world. It has 20 Critical Injury items: weather conditions plus armor penalty helpers.
- To add a condition, drag it from the compendium, or from a GM reminder in chat, onto a token.
- To remove it, open the Token HUD and click its icon in the **Night City Weather** group.
- REF/DEX skill penalties apply automatically.
- The **Night City Weather Tables** compendium holds the Blood Rain and Lightning Strikes tables.

### Chat
- Every weather post is followed by a **GM-only reminder**. It has the rules summary, table rolls and a draggable link to the condition item.
- **Request DV## Resist Torture/Drugs** posts a check card. Each player clicks **Roll** for their own character; this needs the GM to be logged in. For failures, the GM can roll damage, apply it to that character or to selected tokens, and **Undo**, all in the same card.

### Sound
Weather sounds play from the **Simple Weather: NC Edition** playlist, driven by the GM's client. Players adjust their own level with the **Environment** slider in the Playlists tab.

## Troubleshooting

Run these in the browser console (F12):

```js
game.modules.get('simple-weather-night-city').version        // installed version
game.modules.get('simple-weather-night-city').api.fxReport() // wanted vs. on-scene effects
game.modules.get('simple-weather-night-city').api.soundReport() // playlist tracks and volumes
```

- **No visual effects:** check the effects toggle in the window toolbar (`fxActive` in `fxReport()`).
- **No sound:** check **Weather volume (GM)** (normal is 30), then the Environment slider.

## Releasing (maintainer)

1. Upload `night-city-source.zip` to `main`, **once per version**. Don't commit anything else until the run finishes.
2. GitHub Actions rebuilds and tests it, then publishes the release and updates `module.json`.
3. In Foundry, go to **Setup → Add-on Modules → Update**.

`PROJECT_CONTRACT.md` is the project specification and change history.

## Credits

Based on [Simple Weather](https://github.com/dovrosenberg/foundry-simple-weather) by Dov Rosenberg; see its [licence](https://github.com/dovrosenberg/foundry-simple-weather/blob/master/LICENSE.md). Night City Weather and Cyberpunk RED are the property of R. Talsorian Games. This module is unofficial.
