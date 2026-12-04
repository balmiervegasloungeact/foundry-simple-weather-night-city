var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/weather/nightCityRules.mjs
var nightCityRules_exports = {};
__export(nightCityRules_exports, {
  SEASONS: () => SEASONS,
  STRANGE: () => STRANGE,
  die: () => die,
  generateNightCityWeather: () => generateNightCityWeather,
  seasonForMonth: () => seasonForMonth
});
function seasonForMonth(monthZeroBased) {
  if (!Number.isInteger(monthZeroBased) || monthZeroBased < 0 || monthZeroBased > 11) throw new RangeError("Expected 0-based month 0..11");
  const m = monthZeroBased + 1;
  return [12, 1, 2].includes(m) ? "winter" : [3, 4, 5].includes(m) ? "spring" : [6, 7, 8].includes(m) ? "summer" : "autumn";
}
function die(sides, rng = Math.random) {
  const value = rng();
  if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError("Random source must return [0,1)");
  return Math.floor(value * sides) + 1;
}
function generateNightCityWeather({ year, month, day }, rng = Math.random) {
  if (![year, month, day].every(Number.isInteger)) throw new TypeError("Calendar date must contain integer year/month/day");
  const season = seasonForMonth(month), table = SEASONS[season], temperatureRoll = die(6, rng), conditionRoll = die(6, rng);
  const [temperature, celsius, fahrenheit] = table.temperature[temperatureRoll - 1];
  let condition = table.condition[conditionRoll - 1], strange = null;
  if (condition === "Strange") {
    const strangeRoll = die(10, rng), durationRoll = die(6, rng), unit = DURATION_UNIT[strangeRoll - 1];
    condition = strangeRoll === 8 ? ["Cold", "Cool"].includes(temperature) ? "Cold Snap" : "Heat Wave" : STRANGE[strangeRoll - 1];
    strange = { roll: strangeRoll, durationRoll, amount: unit === "minutes" ? durationRoll * 10 : durationRoll, unit };
  }
  return { key: `${year}:${month}:${day}`, date: { year, month, day }, season, temperature, celsius, fahrenheit, condition, strange, rolls: { temperature: temperatureRoll, condition: conditionRoll } };
}
var SEASONS, STRANGE, DURATION_UNIT;
var init_nightCityRules = __esm({
  "src/weather/nightCityRules.mjs"() {
    SEASONS = Object.freeze({
      winter: { temperature: [["Cold", 2, 35], ["Cold", 4, 40], ["Cold", 4, 40], ["Cool", 10, 50], ["Cool", 10, 50], ["Cool", 15, 60]], condition: ["Clear", "Light Rain/Sleet", "Overcast", "Overcast", "Heavy Rain/Sleet", "Strange"] },
      spring: { temperature: [["Cold", 4, 40], ["Cool", 10, 50], ["Cool", 10, 50], ["Cool", 10, 50], ["Warm", 15, 60], ["Warm", 21, 70]], condition: ["Clear", "Light Rain", "Overcast", "Light Rain", "Heavy Rain", "Strange"] },
      summer: { temperature: [["Warm", 15, 60], ["Warm", 21, 70], ["Warm", 21, 70], ["Hot", 27, 80], ["Hot", 27, 80], ["Hot", 32, 90]], condition: ["Light Rain", "Clear", "Overcast", "Overcast", "Clear", "Strange"] },
      autumn: { temperature: [["Cool", 4, 40], ["Warm", 15, 60], ["Warm", 15, 60], ["Warm", 15, 60], ["Warm", 21, 70], ["Hot", 27, 80]], condition: ["Light Rain/Sleet", "Clear", "Overcast", "Overcast", "Clear", "Strange"] }
    });
    STRANGE = Object.freeze(["Radioactive Windstorm", "Ash Storm", "Flooding", "Blood Rain", "Acid Rain", "Deadly Thunderstorm", "Inversion Smog", "Temperature Extreme", "Dust Storm", "Blackout"]);
    DURATION_UNIT = ["minutes", "minutes", "days", "hours", "hours", "minutes", "days", "days", "minutes", "days"];
  }
});

// module.json
var id = "simple-weather-night-city";
var module_default = {
  id,
  title: "Simple Weather: Night City Edition",
  description: "Simple Weather architecture adapted for Cyberpunk RED Night City weather",
  compatibility: {
    minimum: "10",
    verified: "12.343"
  },
  esmodules: [
    "scripts/index.js"
  ],
  styles: [
    "styles/simple-weather.css"
  ],
  packs: [],
  languages: [
    {
      lang: "en",
      name: "English",
      path: "lang/en.json"
    },
    {
      lang: "de",
      name: "Deutsch",
      path: "lang/de.json"
    },
    {
      lang: "sv",
      name: "Svenska",
      path: "lang/sv.json"
    },
    {
      lang: "fr",
      name: "Fran\xE7ais",
      path: "lang/fr.json"
    },
    {
      lang: "hi",
      name: "Hindi",
      path: "lang/hi.json"
    },
    {
      lang: "pl",
      name: "Polski",
      path: "lang/pl.json"
    }
  ],
  authors: [
    {
      name: "Dov Rosenberg",
      "#discord": "",
      "#email": "",
      "#url": ""
    }
  ],
  version: "0.2.0",
  url: "https://github.com/balmiervegasloungeact/foundry-simple-weather-night-city",
  manifest: "https://raw.githubusercontent.com/balmiervegasloungeact/foundry-simple-weather-night-city/main/module.json",
  download: "https://github.com/balmiervegasloungeact/foundry-simple-weather-night-city/releases/download/0.2.0/simple-weather-night-city.zip",
  license: "https://github.com/dovrosenberg/foundry-simple-weather/blob/master/LICENSE.md",
  readme: "https://github.com/dovrosenberg/foundry-simple-weather/blob/master/README.md",
  bugs: "https://github.com/dovrosenberg/foundry-simple-weather/issues",
  changelog: "https://github.com/dovrosenberg/foundry-simple-weather/blob/master/CHANGELOG.md"
};

// src/utils/game.ts
var isClientGM = () => game.user?.isGM || false;
var localize = (stringId) => game.i18n?.localize("swr." + stringId) || "";

// src/utils/log.ts
var messagePrefix = `${id} | `;
function log(force, ...args) {
  try {
    const isDebugging = game.modules.get("_dev-mode")?.api?.getPackageDebugValue(id) || false;
    if (force || isDebugging) {
      console.log(messagePrefix, ...args);
    }
  } catch (e) {
    console.log("ERROR IN LOG FUNCTION:" + e);
  }
}

// src/weather/climateData.ts
var Humidity = /* @__PURE__ */ ((Humidity3) => {
  Humidity3[Humidity3["Barren"] = 0] = "Barren";
  Humidity3[Humidity3["Modest"] = 1] = "Modest";
  Humidity3[Humidity3["Verdant"] = 2] = "Verdant";
  return Humidity3;
})(Humidity || {});
var Climate = /* @__PURE__ */ ((Climate3) => {
  Climate3[Climate3["Cold"] = 0] = "Cold";
  Climate3[Climate3["Temperate"] = 1] = "Temperate";
  Climate3[Climate3["Hot"] = 2] = "Hot";
  return Climate3;
})(Climate || {});
var biomeSelections;
var climateSelections;
var humiditySelections;
var seasonSelections;
function initializeLocalizedText() {
  log(false, "Loading localized climate text");
  biomeSelections = [
    { value: "", text: localize("options.biome.useClimateHumidity") },
    { value: "tundra", text: localize("options.biome.tundra") },
    { value: "alpine", text: localize("options.biome.alpine") },
    { value: "taiga", text: localize("options.biome.taiga") },
    { value: "chaparral", text: localize("options.biome.chaparral") },
    { value: "grassland", text: localize("options.biome.grassland") },
    { value: "forest", text: localize("options.biome.forest") },
    { value: "desert", text: localize("options.biome.desert") },
    { value: "savannah", text: localize("options.biome.savannah") },
    { value: "rainForest", text: localize("options.biome.rainForest") }
  ];
  climateSelections = [
    { value: String(0 /* Cold */), text: localize("options.climate.cold") },
    { value: String(1 /* Temperate */), text: localize("options.climate.temperate") },
    { value: String(2 /* Hot */), text: localize("options.climate.hot") }
  ];
  humiditySelections = [
    { value: String(0 /* Barren */), text: localize("options.humidity.barren") },
    { value: String(1 /* Modest */), text: localize("options.humidity.modest") },
    { value: String(2 /* Verdant */), text: localize("options.humidity.verdant") }
  ];
  seasonSelections = [
    { value: String(0 /* Spring */), text: localize("options.season.spring") },
    { value: String(1 /* Summer */), text: localize("options.season.summer") },
    { value: String(2 /* Fall */), text: localize("options.season.fall") },
    { value: String(3 /* Winter */), text: localize("options.season.winter") }
  ];
}
var allowSeasonSync = function() {
  seasonSelections.splice(0, 0, { value: "sync", text: localize("options.season.sync") });
};
var biomeMappings = {
  tundra: { climate: 0 /* Cold */, humidity: 0 /* Barren */ },
  alpine: { climate: 0 /* Cold */, humidity: 1 /* Modest */ },
  taiga: { climate: 0 /* Cold */, humidity: 2 /* Verdant */ },
  chaparral: { climate: 1 /* Temperate */, humidity: 0 /* Barren */ },
  grassland: { climate: 1 /* Temperate */, humidity: 1 /* Modest */ },
  forest: { climate: 1 /* Temperate */, humidity: 2 /* Verdant */ },
  desert: { climate: 2 /* Hot */, humidity: 0 /* Barren */ },
  savannah: { climate: 2 /* Hot */, humidity: 1 /* Modest */ },
  rainForest: { climate: 2 /* Hot */, humidity: 2 /* Verdant */ }
};

// src/utils/playlist.ts
var Sounds = /* @__PURE__ */ ((Sounds2) => {
  Sounds2["None"] = "None";
  Sounds2["Rain"] = "Rain";
  Sounds2["HeavyRain"] = "HeavyRain";
  Sounds2["RainThunder"] = "RainThunder";
  Sounds2["Thunder"] = "Thunder";
  Sounds2["Hail"] = "Hail";
  Sounds2["Snow"] = "Snow";
  Sounds2["Blizzard"] = "Blizzard";
  Sounds2["Wind"] = "Wind";
  Sounds2["HeavyWind"] = "HeavyWind";
  Sounds2["Tornado"] = "Tornado";
  Sounds2["WildFire"] = "WildFire";
  return Sounds2;
})(Sounds || {});
var defaultFiles = {
  ["None" /* None */]: "",
  ["Rain" /* Rain */]: "modules/simple-weather-night-city/sounds/rain.ogg",
  // https://pixabay.com/sound-effects/calming-rain-257596/
  ["HeavyRain" /* HeavyRain */]: "modules/simple-weather-night-city/sounds/heavyRain.ogg",
  // https://pixabay.com/sound-effects/rain-sounds-210646/
  ["RainThunder" /* RainThunder */]: "modules/simple-weather-night-city/sounds/rainThunder.ogg",
  // https://pixabay.com/sound-effects/rain-weather-lightning-thunder-151314/
  ["Thunder" /* Thunder */]: "modules/simple-weather-night-city/sounds/thunder.ogg",
  // https://pixabay.com/sound-effects/peals-of-thunder-191992/
  ["Hail" /* Hail */]: "modules/simple-weather-night-city/sounds/hail.ogg",
  // https://pixabay.com/sound-effects/hail-74904/
  ["Snow" /* Snow */]: "modules/simple-weather-night-city/sounds/snow.ogg",
  // https://pixabay.com/sound-effects/snow-on-umbrella-61498/
  ["Blizzard" /* Blizzard */]: "modules/simple-weather-night-city/sounds/blizzard.ogg",
  // https://pixabay.com/sound-effects/wind-artic-cold-6195/
  ["Wind" /* Wind */]: "modules/simple-weather-night-city/sounds/wind.ogg",
  // https://pixabay.com/sound-effects/wind-sound-301491/ - the lighter part at the beginning
  ["HeavyWind" /* HeavyWind */]: "modules/simple-weather-night-city/sounds/heavyWind.ogg",
  //https://pixabay.com/sound-effects/wind-128967/
  ["Tornado" /* Tornado */]: "modules/simple-weather-night-city/sounds/tornado.ogg",
  // https://pixabay.com/sound-effects/tornado-sound-better-quality-68141/
  ["WildFire" /* WildFire */]: "modules/simple-weather-night-city/sounds/wildfire.ogg"
  // https://pixabay.com/sound-effects/search/wildfire/
};
var playlistName = `Simple Weather`;
var playlist;
async function initSounds() {
  if (!isClientGM())
    return;
  await generatePlaylist();
  if (playlist) {
    await playlist.deleteEmbeddedDocuments("PlaylistSound", playlist.sounds.reduce((acc, s) => {
      if (s?.id) acc.push(s.id);
      return acc;
    }, []));
    for (const [key, value] of Object.entries(defaultFiles)) {
      if (value)
        await addSound(key, value);
    }
  }
}
async function generatePlaylist() {
  if (!isClientGM())
    return;
  playlist = game.playlists?.find((p) => p.getFlag(id, "playlist"));
  if (!playlist) {
    playlist = await Playlist.create({
      name: playlistName,
      permission: {
        default: 0
      },
      flags: {},
      sounds: [],
      mode: 0,
      playing: false
    });
    await playlist?.setFlag(id, "playlist", true);
  }
  playlist = playlist || void 0;
}
async function addSound(soundType, fileName) {
  if (!isClientGM())
    return;
  if (playlist) {
    let volume = ModuleSettings.get("soundVolume" /* soundVolume */);
    volume = Math.pow(volume / 100, 1 / 0.62);
    await playlist.createEmbeddedDocuments(
      "PlaylistSound",
      [{
        name: Sounds[soundType],
        path: fileName,
        repeat: true,
        volume,
        channel: "environment"
        //CONST.AUDIO_CHANNELS.environment,
      }],
      {}
    );
  } else {
    throw new Error("Trying to add sound to playlist but no playlist present");
  }
}
async function playSound(sound) {
  if (!isClientGM())
    return;
  if (!playlist) {
    await generatePlaylist();
  }
  if (!playlist)
    return;
  await stopSounds();
  const playlistSound = playlist.sounds.getName(Sounds[sound]);
  if (playlistSound)
    await playlist.playSound(playlistSound);
}
async function stopSounds() {
  if (playlist)
    await playlist.stopAll();
}

// src/weather/effectsMap.ts
var availableEffects = {
  LightClouds: {
    core: null,
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "clouds" /* Clouds */,
        options: {
          scale: 1,
          direction: { start: -30, end: 30 },
          speed: 0.4,
          lifetime: 2,
          density: 0.03,
          alpha: 0.7,
          tint: { value: "#000000", apply: false }
        }
      }
    ],
    sound: "None" /* None */
  },
  ModerateClouds: {
    core: null,
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "clouds" /* Clouds */,
        options: {
          scale: 1,
          direction: { start: -30, end: 30 },
          speed: 0.2,
          lifetime: 2.6,
          density: 0.1,
          alpha: 0.7,
          tint: { value: "#ffffff", apply: true }
        }
      }
    ],
    sound: "None" /* None */
  },
  HeavyClouds: {
    core: null,
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "clouds" /* Clouds */,
        options: {
          scale: 1,
          direction: { start: -30, end: 30 },
          speed: 0.1,
          lifetime: 2.6,
          density: 0.3,
          alpha: 0.5,
          tint: { value: "#ffffff", apply: true }
        }
      }
    ],
    sound: "None" /* None */
  },
  StormClouds: {
    core: null,
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "clouds" /* Clouds */,
        options: {
          scale: 1,
          direction: { start: -30, end: 30 },
          speed: 0.1,
          lifetime: 2.6,
          density: 0.6,
          alpha: 1,
          tint: { value: "#776e6e", apply: true }
        }
      }
    ],
    sound: "None" /* None */
  },
  Overcast: {
    core: null,
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "fog" /* Fog */,
        options: {
          scale: 1,
          speed: 0.3,
          lifetime: 1,
          density: 0.08,
          alpha: 1,
          tint: { value: "#c2bdbd", apply: true }
        }
      }
    ],
    sound: "None" /* None */
  },
  // drifting around, not linear
  BlusterWind: {
    core: null,
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "leaves" /* Leaves */,
        options: {
          scale: 0.7,
          speed: 2.8,
          lifetime: 1,
          density: 0.1,
          alpha: 0.8,
          tint: { value: "#4F4040", apply: true }
        }
      }
    ],
    sound: "Wind" /* Wind */
  },
  // snow in each direction
  BlusterSnow: {
    core: { effect: "snow" },
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "snow" /* Snow */,
        options: {
          scale: 1,
          direction: { start: -30, end: 30 },
          speed: 2.8,
          lifetime: 1,
          density: 0.1,
          alpha: 1,
          tint: { value: "#ffffff", apply: false }
        }
      },
      {
        style: 1 /* Particle */,
        type: "snow" /* Snow */,
        options: {
          scale: 1,
          direction: { start: 60, end: 120 },
          speed: 2.8,
          lifetime: 1,
          density: 0.1,
          alpha: 1,
          tint: { value: "#ffffff", apply: false }
        }
      },
      {
        style: 1 /* Particle */,
        type: "snow" /* Snow */,
        options: {
          scale: 1,
          direction: { start: 150, end: 210 },
          speed: 2.8,
          lifetime: 1,
          density: 0.1,
          alpha: 1,
          tint: { value: "#ffffff", apply: false }
        }
      },
      {
        style: 1 /* Particle */,
        type: "snow" /* Snow */,
        options: {
          scale: 1,
          direction: { start: 240, end: 300 },
          speed: 2.8,
          lifetime: 1,
          density: 0.1,
          alpha: 1,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "Snow" /* Snow */
  },
  LightWind: {
    core: null,
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "snow" /* Snow */,
        options: {
          scale: 0.6,
          direction: { start: -15, end: 15 },
          speed: 1,
          lifetime: 1,
          density: 0.1,
          alpha: 1,
          tint: { value: "#1d1d1b", apply: true }
        }
      }
    ],
    sound: "Wind" /* Wind */
  },
  ModerateWind: {
    core: null,
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "snow" /* Snow */,
        options: {
          scale: 0.6,
          direction: { start: -15, end: 15 },
          speed: 2,
          lifetime: 1,
          density: 0.1,
          alpha: 1,
          tint: { value: "#1d1d1b", apply: true }
        }
      }
    ],
    sound: "Wind" /* Wind */
  },
  HeavyWind: {
    core: null,
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "snow" /* Snow */,
        options: {
          scale: 0.6,
          direction: { start: -15, end: 15 },
          speed: 3,
          lifetime: 1,
          density: 0.2,
          alpha: 1,
          tint: { value: "#1d1d1b", apply: true }
        }
      }
    ],
    sound: "HeavyWind" /* HeavyWind */
  },
  BlusterRain: {
    core: {
      effect: "rain"
    },
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "rain" /* Rain */,
        options: {
          scale: 0.4,
          direction: { start: -30, end: 30 },
          speed: 0.1,
          lifetime: 0.8,
          density: 0.1,
          alpha: 0.7,
          tint: { value: "#000000", apply: false }
        }
      },
      {
        style: 1 /* Particle */,
        type: "rain" /* Rain */,
        options: {
          scale: 0.4,
          direction: { start: 60, end: 120 },
          speed: 0.1,
          lifetime: 0.8,
          density: 0.1,
          alpha: 0.7,
          tint: { value: "#000000", apply: false }
        }
      },
      {
        style: 1 /* Particle */,
        type: "rain" /* Rain */,
        options: {
          scale: 0.4,
          direction: { start: 150, end: 210 },
          speed: 0.1,
          lifetime: 0.8,
          density: 0.1,
          alpha: 0.7,
          tint: { value: "#000000", apply: false }
        }
      },
      {
        style: 1 /* Particle */,
        type: "rain" /* Rain */,
        options: {
          scale: 0.4,
          direction: { start: 240, end: 300 },
          speed: 0.1,
          lifetime: 0.8,
          density: 0.1,
          alpha: 0.7,
          tint: { value: "#000000", apply: false }
        }
      }
    ],
    sound: "Rain" /* Rain */
  },
  LightRain: {
    core: {
      effect: "rain"
    },
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "rain" /* Rain */,
        options: {
          scale: 1,
          direction: { start: 60, end: 120 },
          speed: 0.1,
          lifetime: 0.8,
          density: 0.1,
          alpha: 0.7,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "Rain" /* Rain */
  },
  ModerateRain: {
    core: {
      effect: "rainStorm"
    },
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "rain" /* Rain */,
        options: {
          scale: 1,
          direction: { start: 60, end: 120 },
          speed: 0.5,
          lifetime: 0.8,
          density: 1,
          alpha: 0.7,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "Rain" /* Rain */
  },
  HeavyRain: {
    core: {
      effect: "rainStorm"
    },
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "rain" /* Rain */,
        options: {
          scale: 1.3,
          direction: { start: 60, end: 120 },
          speed: 0.5,
          lifetime: 0.8,
          density: 1.7,
          alpha: 0.7,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "HeavyRain" /* HeavyRain */
  },
  LightFog: {
    core: {
      effect: "fog"
    },
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "fog" /* Fog */,
        options: {
          scale: 1,
          speed: 0.5,
          lifetime: 1,
          density: 0.05,
          alpha: 0.4,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "None" /* None */
  },
  ModerateFog: {
    core: {
      effect: "fog"
    },
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "fog" /* Fog */,
        options: {
          scale: 1,
          speed: 0.5,
          lifetime: 1,
          density: 0.08,
          alpha: 0.4,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "None" /* None */
  },
  HeavyFog: {
    core: {
      effect: "fog"
    },
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "fog" /* Fog */,
        options: {
          scale: 1,
          speed: 0.5,
          lifetime: 1,
          density: 0.12,
          alpha: 0.4,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "None" /* None */
  },
  RollingFog: {
    core: {
      effect: "fog"
    },
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "fog" /* Fog */,
        options: {
          scale: 1,
          speed: 3.5,
          lifetime: 1,
          density: 0.08,
          alpha: 0.4,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "None" /* None */
  },
  Lightning: {
    core: null,
    fxMaster: [
      {
        style: 0 /* Filter */,
        type: "lightning" /* Lightning */,
        options: {
          frequency: 500,
          spark_duration: 300,
          brightness: 1.3
        }
      }
    ],
    sound: "Thunder" /* Thunder */
  },
  Wildfire: {
    core: null,
    fxMaster: [
      // use lightning to make a flicker
      {
        style: 0 /* Filter */,
        type: "lightning" /* Lightning */,
        options: {
          frequency: 100,
          spark_duration: 2e3,
          brightness: 1.1
        }
      },
      {
        style: 1 /* Particle */,
        type: "embers" /* Embers */,
        options: {
          scale: 1.3,
          speed: 1,
          lifetime: 1,
          density: 0.9,
          alpha: 1,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "WildFire" /* WildFire */
  },
  LightSnow: {
    core: {
      effect: "snow"
    },
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "snow" /* Snow */,
        options: {
          scale: 1,
          direction: { start: 60, end: 120 },
          speed: 1,
          lifetime: 1,
          density: 0.1,
          alpha: 1,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "Snow" /* Snow */
  },
  ModerateSnow: {
    core: {
      effect: "snow"
    },
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "snowstorm" /* Snowstorm */,
        options: {
          scale: 1,
          direction: { start: 60, end: 120 },
          speed: 1,
          lifetime: 1,
          density: 0.9,
          alpha: 1,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "Snow" /* Snow */
  },
  HeavySnow: {
    core: {
      effect: "blizzard"
    },
    fxMaster: [
      // two different snow effects
      {
        style: 1 /* Particle */,
        type: "snowstorm" /* Snowstorm */,
        options: {
          scale: 1,
          direction: { start: 60, end: 90 },
          speed: 1.9,
          lifetime: 1,
          density: 0.9,
          alpha: 1,
          tint: { value: "#ffffff", apply: false }
        }
      },
      {
        style: 1 /* Particle */,
        type: "snowstorm" /* Snowstorm */,
        options: {
          scale: 1,
          direction: { start: 90, end: 120 },
          speed: 1.5,
          lifetime: 1,
          density: 0.9,
          alpha: 1,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "Blizzard" /* Blizzard */
  },
  WhiteoutSnow: {
    core: {
      effect: "blizzard"
    },
    // two different snow effects plus fog
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "snowstorm" /* Snowstorm */,
        options: {
          scale: 1,
          direction: { start: 60, end: 90 },
          speed: 1.9,
          lifetime: 1,
          density: 0.9,
          alpha: 1,
          tint: { value: "#ffffff", apply: false }
        }
      },
      {
        style: 1 /* Particle */,
        type: "snowstorm" /* Snowstorm */,
        options: {
          scale: 1,
          direction: { start: 90, end: 120 },
          speed: 1.5,
          lifetime: 1,
          density: 0.9,
          alpha: 1,
          tint: { value: "#ffffff", apply: false }
        }
      },
      {
        style: 1 /* Particle */,
        type: "fog" /* Fog */,
        options: {
          scale: 1,
          speed: 1,
          lifetime: 1,
          density: 0.15,
          alpha: 0.9,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "Blizzard" /* Blizzard */
  },
  Hail: {
    core: {
      effect: "rainStorm"
    },
    fxMaster: [{
      style: 1 /* Particle */,
      type: "rainsimple" /* RainSimple */,
      options: {
        scale: 4,
        direction: { start: 60, end: 120 },
        speed: 0.2,
        lifetime: 0.2,
        density: 0.05,
        alpha: 1,
        tint: { value: "#ffffff", apply: false }
      }
    }],
    sound: "Hail" /* Hail */
  },
  Sleet: {
    core: {
      effect: "rainStorm"
    },
    // rain plus snow
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "rain" /* Rain */,
        options: {
          scale: 1,
          direction: { start: 60, end: 90 },
          // tighter range because we need snow direction to be similar
          speed: 0.5,
          lifetime: 0.8,
          density: 1,
          alpha: 0.7,
          tint: { value: "#ffffff", apply: false }
        }
      },
      {
        style: 1 /* Particle */,
        type: "snowstorm" /* Snowstorm */,
        options: {
          scale: 1,
          direction: { start: 60, end: 90 },
          speed: 1,
          lifetime: 1,
          density: 0.9,
          alpha: 1,
          tint: { value: "#ffffff", apply: false }
        }
      }
    ],
    sound: "Hail" /* Hail */
  },
  // like a colored blizzard, with smaller particles
  DustStorm: {
    core: {
      effect: ""
    },
    fxMaster: [
      {
        style: 1 /* Particle */,
        type: "snowstorm" /* Snowstorm */,
        options: {
          scale: 0.5,
          direction: { start: -30, end: 30 },
          speed: 1.9,
          lifetime: 1,
          density: 0.9,
          alpha: 1,
          tint: { value: "#8f8c61", apply: true }
        }
      },
      {
        style: 1 /* Particle */,
        type: "snowstorm" /* Snowstorm */,
        options: {
          scale: 0.5,
          direction: { start: 150, end: 210 },
          speed: 1.5,
          lifetime: 1,
          density: 0.9,
          alpha: 1,
          tint: { value: "#8f8c61", apply: true }
        }
      },
      {
        style: 1 /* Particle */,
        type: "fog" /* Fog */,
        options: {
          scale: 1,
          speed: 1,
          lifetime: 1,
          density: 0.15,
          alpha: 0.9,
          tint: { value: "#8f8c61", apply: true }
        }
      }
    ],
    sound: "HeavyWind" /* HeavyWind */
  }
};
var joinEffects = function(effect1, effect2) {
  const output = foundry.utils.deepClone(effect1);
  if (!output.core)
    output.core = { effect: "" };
  if (!output.fxMaster)
    output.fxMaster = [];
  output.core.effect = output.core?.effect || effect2.core?.effect || "";
  output.fxMaster = output.fxMaster.length + (effect2?.fxMaster?.length || 0) == 0 ? null : output.fxMaster.concat(effect2.fxMaster || []);
  output.sound = effect1.sound ?? effect2.sound ?? "None" /* None */;
  return output;
};

// src/weather/Forecast.ts
var Forecast = class {
  timestamp;
  // the timestamp of the forecast
  humidity;
  // the humidity selection
  climate;
  // the climate selection
  hexFlowerCell;
  // number of the cell in the hex flower
  constructor(timestamp, climate, humidity, hexFlowerCell) {
    this.timestamp = timestamp;
    this.climate = climate;
    this.humidity = humidity;
    this.hexFlowerCell = hexFlowerCell;
  }
  // getters
  get sunniness() {
    return weatherSunniness[this.climate][this.humidity][this.hexFlowerCell];
  }
  get description() {
    const dayOfWeek = SimpleCalendar.api.timestampToDate(this.timestamp)?.display.weekday;
    return `${dayOfWeek} - ${weatherDescriptions[this.climate][this.humidity][this.hexFlowerCell]} (${this.temperature})`;
  }
  get temperature() {
    const temperature = weatherTemperatures[this.climate][this.humidity][this.hexFlowerCell];
    if (temperature === null || temperature === void 0)
      return "";
    if (ModuleSettings.get("useCelsius" /* useCelsius */))
      return Math.floor((temperature - 32) * 5 / 9) + "\xB0C";
    else
      return temperature + "\xB0F";
  }
  get icon() {
    switch (this.sunniness) {
      case 0 /* Clear */:
        return "fa-sun";
      case 1 /* PartlyCloudy */:
        return "fa-cloud-sun";
      case 2 /* MostlyCloudy */:
      case 3 /* Cloudy */:
        return "fa-cloud";
      case 4 /* Fog */:
        return "fa-smog";
      case 5 /* LightRain */:
        return "fa-cloud-rain";
      case 6 /* HeavyRain */:
        return "fa-cloud-showers-heavy";
      case 7 /* Snow */:
        return "fa-snowflake";
      case 8 /* Wind */:
        return "fa-wind";
      case 9 /* Lightning */:
        return "fa-cloud-bolt";
      case 10 /* Tornado */:
        return "fa-tornado";
      case 11 /* WildFire */:
        return "fa-fire";
      default:
        return "";
    }
  }
};

// src/weather/weatherMap.ts
function initializeLocalizedText2() {
  log(false, "Loading localized weather text");
  const localizeClimates = {
    [0 /* Cold */]: "cold",
    [1 /* Temperate */]: "temperate",
    [2 /* Hot */]: "hot"
  };
  const localizeHumidities = {
    [0 /* Barren */]: "barren",
    [1 /* Modest */]: "modest",
    [2 /* Verdant */]: "verdant"
  };
  const climateArray = Object.values(Climate);
  const humidityArray = Object.values(Humidity);
  for (let c = climateArray.length / 2; c < climateArray.length; c++) {
    const climate = climateArray[c];
    for (let h = humidityArray.length / 2; h < humidityArray.length; h++) {
      const humidity = humidityArray[h];
      for (let i = 0; i < 37; i++) {
        weatherDescriptions[climate][humidity][i] = localize(`description.${localizeClimates[climate]}.${localizeHumidities[humidity]}.${descriptionOrder[i]}`);
      }
    }
  }
}
var moveProbabilities = [];
moveProbabilities[2 /* Fall */] = {
  [-1 /* stay */]: 0.2,
  [0 /* N */]: 0.066,
  [1 /* NE */]: 0.022,
  [2 /* SE */]: 0.111,
  [3 /* S */]: 0.2,
  [4 /* SW */]: 0.246,
  [5 /* NW */]: 0.155
};
moveProbabilities[3 /* Winter */] = {
  [-1 /* stay */]: 0.2,
  [0 /* N */]: 0.022,
  [1 /* NE */]: 0.066,
  [2 /* SE */]: 0.155,
  [3 /* S */]: 0.246,
  [4 /* SW */]: 0.2,
  [5 /* NW */]: 0.111
};
moveProbabilities[0 /* Spring */] = {
  [-1 /* stay */]: 0.2,
  [0 /* N */]: 0.2,
  [1 /* NE */]: 0.246,
  [2 /* SE */]: 0.155,
  [3 /* S */]: 0.066,
  [4 /* SW */]: 0.022,
  [5 /* NW */]: 0.111
};
moveProbabilities[1 /* Summer */] = {
  [-1 /* stay */]: 0.2,
  [0 /* N */]: 0.246,
  [1 /* NE */]: 0.2,
  [2 /* SE */]: 0.111,
  [3 /* S */]: 0.022,
  [4 /* SW */]: 0.066,
  [5 /* NW */]: 0.155
};
var startingCells = [[], [], [], []];
startingCells[1 /* Summer */] = [9, 10, 11, 12, 13, 14];
startingCells[2 /* Fall */] = [15, 16, 17, 18, 19, 20, 21];
startingCells[3 /* Winter */] = [22, 23, 24, 25, 26, 27];
startingCells[0 /* Spring */] = [15, 16, 17, 18, 19, 20, 21];
var nextCell = [[], [], [], []];
nextCell[1 /* Summer */] = [
  // N, NE, SE, S, SW, NW
  [0, 1, 5, 4, 3, 18],
  [1, 2, 6, 5, 0, 1],
  [2, 3, 7, 6, 1, 2],
  [3, 0, 3, 7, 2, 3],
  [0, 5, 10, 9, 4, 4],
  [1, 6, 11, 10, 4, 0],
  [2, 7, 12, 11, 5, 1],
  [3, 7, 13, 7, 6, 2],
  [19, 8, 14, 13, 8, 8],
  [4, 10, 10, 9, 14, 9],
  [5, 11, 11, 11, 9, 4],
  [6, 12, 12, 11, 10, 5],
  [12, 13, 13, 12, 11, 6],
  [8, 14, 14, 8, 12, 7],
  [14, 9, 9, 14, 13, 8],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1]
];
nextCell[2 /* Fall */] = [
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [9, 10, 16, 15, 14, 9],
  [10, 11, 17, 16, 9, 10],
  [11, 12, 18, 17, 10, 11],
  [12, 13, 19, 18, 11, 12],
  [13, 14, 20, 19, 12, 13],
  [14, 9, 21, 20, 13, 14],
  [9, 16, 22, 15, 21, 15],
  [10, 17, 23, 22, 15, 9],
  [11, 18, 24, 23, 16, 10],
  [12, 19, 25, 24, 17, 11],
  [13, 20, 26, 25, 18, 12],
  [14, 21, 27, 26, 19, 13],
  [21, 15, 21, 27, 20, 14],
  [16, 23, 22, 22, 27, 15],
  [17, 24, 23, 23, 22, 16],
  [18, 25, 24, 24, 23, 17],
  [19, 26, 25, 25, 24, 18],
  [20, 27, 26, 26, 25, 19],
  [21, 22, 27, 27, 26, 20],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1]
];
nextCell[3 /* Winter */] = [
  // N, NE, SE, S, SW, NW
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1],
  [22, 23, 28, 22, 27, 22],
  [28, 24, 29, 28, 22, 23],
  [24, 25, 30, 24, 23, 23],
  [30, 26, 31, 30, 24, 36],
  [26, 27, 32, 31, 25, 26],
  [27, 22, 27, 27, 26, 27],
  [23, 29, 33, 17, 28, 22],
  [29, 30, 34, 33, 28, 23],
  [25, 31, 35, 34, 29, 24],
  [26, 32, 36, 35, 30, 25],
  [32, 32, 32, 36, 31, 26],
  [29, 34, 33, 33, 36, 28],
  [30, 35, 34, 34, 33, 29],
  [31, 32, 36, 35, 35, 30],
  [32, 33, 18, 36, 35, 31]
];
nextCell[0 /* Spring */] = nextCell[2 /* Fall */];
var cellValidForSeason = (season, cell) => {
  return nextCell[season][cell][0] !== -1;
};
var weatherDescriptions = new Array(Object.keys(Climate).length / 2).fill("").map(() => new Array(Object.keys(Humidity).length / 2).fill("").map(() => new Array(37).fill("")));
var weatherTemperatures = new Array(Object.keys(Climate).length / 2).fill(0).map(() => new Array(Object.keys(Humidity).length / 2).fill(0).map(() => new Array(37).fill(0)));
var weatherSunniness = new Array(Object.keys(Climate).length / 2).fill(0).map(() => new Array(Object.keys(Humidity).length / 2).fill(0).map(() => new Array(37).fill(0)));
var weatherOptions = new Array(Object.keys(Climate).length / 2).fill({}).map(() => new Array(Object.keys(Humidity).length / 2).fill({}).map(() => new Array(37).fill({})));
var descriptionOrder = [
  "summer.1",
  "summer.2",
  "summer.3",
  "summer.5",
  "summer.4",
  "summer.6",
  "summer.7",
  "summer.8",
  "summer.9",
  "springfall.warm.1",
  "springfall.warm.2",
  "springfall.warm.3",
  "springfall.warm.4",
  "springfall.warm.5",
  "springfall.warm.6",
  "springfall.1",
  "springfall.2",
  "springfall.3",
  "springfall.4",
  "springfall.5",
  "springfall.6",
  "springfall.7",
  "springfall.cool.1",
  "springfall.cool.2",
  "springfall.cool.3",
  "springfall.cool.4",
  "springfall.cool.5",
  "springfall.cool.6",
  "winter.1",
  "winter.2",
  "winter.3",
  "winter.4",
  "winter.5",
  "winter.6",
  "winter.7",
  "winter.8",
  "winter.9"
];
var descriptionCells = {
  "summer1": 0,
  "summer2": 1,
  "summer3": 2,
  "summer4": 3,
  "summer5": 4,
  "summer6": 5,
  "summer7": 6,
  "summer8": 7,
  "summer9": 8,
  "springfall_warm1": 9,
  "springfall_warm2": 10,
  "springfall_warm3": 11,
  "springfall_warm4": 12,
  "springfall_warm5": 13,
  "springfall_warm6": 14,
  "springfall1": 15,
  "springfall2": 16,
  "springfall3": 17,
  "springfall4": 18,
  "springfall5": 19,
  "springfall6": 20,
  "springfall7": 21,
  "springfall_cool1": 22,
  "springfall_cool2": 23,
  "springfall_cool3": 24,
  "springfall_cool4": 25,
  "springfall_cool5": 26,
  "springfall_cool6": 27,
  "winter1": 28,
  "winter2": 29,
  "winter3": 30,
  "winter4": 31,
  "winter5": 32,
  "winter6": 33,
  "winter7": 34,
  "winter8": 35,
  "winter9": 36
};
weatherTemperatures[0 /* Cold */][0 /* Barren */] = [
  44,
  51,
  60,
  47,
  42,
  46,
  49,
  75,
  36,
  30,
  32,
  28,
  40,
  49,
  32,
  23,
  18,
  14,
  32,
  36,
  51,
  36,
  11,
  9,
  19,
  30,
  23,
  32,
  -3,
  -53,
  -15,
  18,
  -38,
  -24,
  -35,
  -9,
  4
];
weatherTemperatures[0 /* Cold */][1 /* Modest */] = [
  44,
  51,
  60,
  47,
  42,
  46,
  49,
  80,
  36,
  30,
  32,
  28,
  40,
  49,
  32,
  23,
  18,
  14,
  32,
  36,
  51,
  36,
  11,
  9,
  19,
  30,
  23,
  32,
  -3,
  -53,
  -15,
  18,
  -38,
  -24,
  -35,
  -9,
  4
];
weatherTemperatures[0 /* Cold */][2 /* Verdant */] = [
  44,
  51,
  60,
  47,
  42,
  46,
  49,
  75,
  36,
  30,
  32,
  28,
  40,
  49,
  32,
  23,
  18,
  14,
  32,
  36,
  51,
  36,
  11,
  9,
  19,
  30,
  23,
  32,
  -3,
  -53,
  -15,
  18,
  -38,
  -24,
  -35,
  -9,
  4
];
weatherTemperatures[1 /* Temperate */][0 /* Barren */] = [
  79,
  83,
  87,
  73,
  78,
  90,
  81,
  100,
  75,
  72,
  73,
  71,
  77,
  81,
  73,
  68,
  66,
  64,
  73,
  75,
  83,
  75,
  63,
  61,
  66,
  72,
  68,
  73,
  55,
  30,
  49,
  66,
  38,
  44,
  39,
  52,
  59
];
weatherTemperatures[1 /* Temperate */][1 /* Modest */] = [
  70,
  77,
  86,
  73,
  68,
  72,
  83,
  110,
  63,
  67,
  59,
  55,
  66,
  75,
  59,
  50,
  45,
  41,
  59,
  63,
  77,
  63,
  39,
  37,
  46,
  57,
  50,
  59,
  25,
  -23,
  14,
  45,
  -8,
  5,
  -6,
  19,
  32
];
weatherTemperatures[1 /* Temperate */][2 /* Verdant */] = [
  70,
  77,
  86,
  73,
  68,
  72,
  83,
  110,
  63,
  67,
  59,
  55,
  66,
  75,
  59,
  36,
  32,
  38,
  59,
  63,
  77,
  63,
  28,
  26,
  46,
  52,
  50,
  59,
  16,
  -23,
  14,
  45,
  -10,
  0,
  -6,
  19,
  22
];
weatherTemperatures[2 /* Hot */][0 /* Barren */] = [
  93,
  96,
  100,
  94,
  92,
  94,
  95,
  110,
  90,
  87,
  88,
  86,
  91,
  95,
  88,
  84,
  82,
  80,
  88,
  90,
  96,
  90,
  79,
  78,
  82,
  87,
  84,
  88,
  73,
  51,
  67,
  82,
  58,
  66,
  59,
  70,
  76
];
weatherTemperatures[2 /* Hot */][1 /* Modest */] = [
  79,
  80,
  82,
  79,
  79,
  79,
  80,
  86,
  78,
  77,
  77,
  76,
  78,
  80,
  77,
  75,
  74,
  73,
  77,
  78,
  80,
  78,
  73,
  73,
  74,
  76,
  75,
  77,
  71,
  61,
  68,
  74,
  64,
  63,
  65,
  69,
  72
];
weatherTemperatures[2 /* Hot */][2 /* Verdant */] = [
  85,
  86,
  87,
  85,
  84,
  85,
  85,
  91,
  84,
  83,
  83,
  82,
  84,
  85,
  83,
  82,
  81,
  80,
  83,
  84,
  86,
  83,
  80,
  80,
  81,
  83,
  82,
  83,
  78,
  70,
  76,
  81,
  73,
  75,
  73,
  77,
  79
];
weatherSunniness[0 /* Cold */][0 /* Barren */] = [
  0 /* Clear */,
  3 /* Cloudy */,
  0 /* Clear */,
  1 /* PartlyCloudy */,
  1 /* PartlyCloudy */,
  2 /* MostlyCloudy */,
  5 /* LightRain */,
  0 /* Clear */,
  7 /* Snow */,
  8 /* Wind */,
  0 /* Clear */,
  1 /* PartlyCloudy */,
  0 /* Clear */,
  3 /* Cloudy */,
  6 /* HeavyRain */,
  8 /* Wind */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  5 /* LightRain */,
  2 /* MostlyCloudy */,
  3 /* Cloudy */,
  0 /* Clear */,
  4 /* Fog */,
  0 /* Clear */,
  3 /* Cloudy */,
  8 /* Wind */,
  8 /* Wind */,
  0 /* Clear */,
  0 /* Clear */,
  7 /* Snow */,
  7 /* Snow */,
  7 /* Snow */,
  3 /* Cloudy */,
  3 /* Cloudy */,
  2 /* MostlyCloudy */,
  7 /* Snow */
];
weatherSunniness[0 /* Cold */][1 /* Modest */] = [
  0 /* Clear */,
  3 /* Cloudy */,
  0 /* Clear */,
  1 /* PartlyCloudy */,
  1 /* PartlyCloudy */,
  5 /* LightRain */,
  6 /* HeavyRain */,
  0 /* Clear */,
  7 /* Snow */,
  8 /* Wind */,
  0 /* Clear */,
  1 /* PartlyCloudy */,
  0 /* Clear */,
  3 /* Cloudy */,
  6 /* HeavyRain */,
  8 /* Wind */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  5 /* LightRain */,
  3 /* Cloudy */,
  3 /* Cloudy */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  3 /* Cloudy */,
  8 /* Wind */,
  8 /* Wind */,
  0 /* Clear */,
  0 /* Clear */,
  7 /* Snow */,
  7 /* Snow */,
  7 /* Snow */,
  3 /* Cloudy */,
  7 /* Snow */,
  1 /* PartlyCloudy */,
  7 /* Snow */
];
weatherSunniness[0 /* Cold */][2 /* Verdant */] = [
  0 /* Clear */,
  3 /* Cloudy */,
  5 /* LightRain */,
  1 /* PartlyCloudy */,
  5 /* LightRain */,
  6 /* HeavyRain */,
  6 /* HeavyRain */,
  0 /* Clear */,
  7 /* Snow */,
  8 /* Wind */,
  5 /* LightRain */,
  1 /* PartlyCloudy */,
  0 /* Clear */,
  6 /* HeavyRain */,
  6 /* HeavyRain */,
  8 /* Wind */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  5 /* LightRain */,
  5 /* LightRain */,
  9 /* Lightning */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  3 /* Cloudy */,
  8 /* Wind */,
  8 /* Wind */,
  0 /* Clear */,
  0 /* Clear */,
  7 /* Snow */,
  7 /* Snow */,
  7 /* Snow */,
  3 /* Cloudy */,
  7 /* Snow */,
  1 /* PartlyCloudy */,
  7 /* Snow */
];
weatherSunniness[1 /* Temperate */][0 /* Barren */] = [
  0 /* Clear */,
  9 /* Lightning */,
  0 /* Clear */,
  1 /* PartlyCloudy */,
  1 /* PartlyCloudy */,
  2 /* MostlyCloudy */,
  5 /* LightRain */,
  0 /* Clear */,
  11 /* WildFire */,
  8 /* Wind */,
  0 /* Clear */,
  1 /* PartlyCloudy */,
  0 /* Clear */,
  3 /* Cloudy */,
  6 /* HeavyRain */,
  8 /* Wind */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  5 /* LightRain */,
  2 /* MostlyCloudy */,
  9 /* Lightning */,
  0 /* Clear */,
  4 /* Fog */,
  0 /* Clear */,
  3 /* Cloudy */,
  8 /* Wind */,
  8 /* Wind */,
  0 /* Clear */,
  7 /* Snow */,
  0 /* Clear */,
  5 /* LightRain */,
  7 /* Snow */,
  3 /* Cloudy */,
  3 /* Cloudy */,
  2 /* MostlyCloudy */,
  7 /* Snow */
];
weatherSunniness[1 /* Temperate */][1 /* Modest */] = [
  0 /* Clear */,
  9 /* Lightning */,
  0 /* Clear */,
  1 /* PartlyCloudy */,
  1 /* PartlyCloudy */,
  5 /* LightRain */,
  6 /* HeavyRain */,
  0 /* Clear */,
  10 /* Tornado */,
  8 /* Wind */,
  0 /* Clear */,
  1 /* PartlyCloudy */,
  0 /* Clear */,
  3 /* Cloudy */,
  6 /* HeavyRain */,
  8 /* Wind */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  5 /* LightRain */,
  3 /* Cloudy */,
  9 /* Lightning */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  3 /* Cloudy */,
  8 /* Wind */,
  8 /* Wind */,
  0 /* Clear */,
  0 /* Clear */,
  7 /* Snow */,
  7 /* Snow */,
  7 /* Snow */,
  3 /* Cloudy */,
  7 /* Snow */,
  2 /* MostlyCloudy */,
  7 /* Snow */
];
weatherSunniness[1 /* Temperate */][2 /* Verdant */] = [
  0 /* Clear */,
  9 /* Lightning */,
  5 /* LightRain */,
  1 /* PartlyCloudy */,
  5 /* LightRain */,
  6 /* HeavyRain */,
  6 /* HeavyRain */,
  0 /* Clear */,
  8 /* Wind */,
  8 /* Wind */,
  5 /* LightRain */,
  1 /* PartlyCloudy */,
  0 /* Clear */,
  6 /* HeavyRain */,
  6 /* HeavyRain */,
  8 /* Wind */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  6 /* HeavyRain */,
  6 /* HeavyRain */,
  6 /* HeavyRain */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  3 /* Cloudy */,
  8 /* Wind */,
  8 /* Wind */,
  0 /* Clear */,
  0 /* Clear */,
  7 /* Snow */,
  7 /* Snow */,
  7 /* Snow */,
  3 /* Cloudy */,
  7 /* Snow */,
  1 /* PartlyCloudy */,
  7 /* Snow */
];
weatherSunniness[2 /* Hot */][0 /* Barren */] = [
  0 /* Clear */,
  3 /* Cloudy */,
  0 /* Clear */,
  1 /* PartlyCloudy */,
  1 /* PartlyCloudy */,
  2 /* MostlyCloudy */,
  5 /* LightRain */,
  0 /* Clear */,
  10 /* Tornado */,
  8 /* Wind */,
  0 /* Clear */,
  1 /* PartlyCloudy */,
  0 /* Clear */,
  3 /* Cloudy */,
  6 /* HeavyRain */,
  8 /* Wind */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  6 /* HeavyRain */,
  2 /* MostlyCloudy */,
  9 /* Lightning */,
  0 /* Clear */,
  4 /* Fog */,
  0 /* Clear */,
  3 /* Cloudy */,
  8 /* Wind */,
  8 /* Wind */,
  0 /* Clear */,
  0 /* Clear */,
  9 /* Lightning */,
  5 /* LightRain */,
  5 /* LightRain */,
  8 /* Wind */,
  3 /* Cloudy */,
  2 /* MostlyCloudy */,
  5 /* LightRain */
];
weatherSunniness[2 /* Hot */][1 /* Modest */] = [
  0 /* Clear */,
  8 /* Wind */,
  0 /* Clear */,
  1 /* PartlyCloudy */,
  1 /* PartlyCloudy */,
  5 /* LightRain */,
  6 /* HeavyRain */,
  0 /* Clear */,
  11 /* WildFire */,
  8 /* Wind */,
  0 /* Clear */,
  1 /* PartlyCloudy */,
  0 /* Clear */,
  3 /* Cloudy */,
  9 /* Lightning */,
  8 /* Wind */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  6 /* HeavyRain */,
  3 /* Cloudy */,
  9 /* Lightning */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  3 /* Cloudy */,
  8 /* Wind */,
  8 /* Wind */,
  0 /* Clear */,
  0 /* Clear */,
  6 /* HeavyRain */,
  6 /* HeavyRain */,
  6 /* HeavyRain */,
  8 /* Wind */,
  5 /* LightRain */,
  2 /* MostlyCloudy */,
  5 /* LightRain */
];
weatherSunniness[2 /* Hot */][2 /* Verdant */] = [
  0 /* Clear */,
  9 /* Lightning */,
  5 /* LightRain */,
  1 /* PartlyCloudy */,
  5 /* LightRain */,
  6 /* HeavyRain */,
  6 /* HeavyRain */,
  0 /* Clear */,
  10 /* Tornado */,
  8 /* Wind */,
  5 /* LightRain */,
  1 /* PartlyCloudy */,
  0 /* Clear */,
  6 /* HeavyRain */,
  6 /* HeavyRain */,
  0 /* Clear */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  5 /* LightRain */,
  5 /* LightRain */,
  5 /* LightRain */,
  3 /* Cloudy */,
  4 /* Fog */,
  0 /* Clear */,
  3 /* Cloudy */,
  8 /* Wind */,
  8 /* Wind */,
  0 /* Clear */,
  0 /* Clear */,
  6 /* HeavyRain */,
  6 /* HeavyRain */,
  6 /* HeavyRain */,
  3 /* Cloudy */,
  6 /* HeavyRain */,
  1 /* PartlyCloudy */,
  6 /* HeavyRain */
];
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.summer1] = { fx: availableEffects.LightWind };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.summer2] = { fx: joinEffects(availableEffects.Overcast, availableEffects.BlusterWind) };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.summer4] = { fx: availableEffects.LightClouds };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.summer5] = { fx: joinEffects(availableEffects.LightClouds, availableEffects.LightWind) };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.summer6] = { fx: availableEffects.ModerateClouds };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.summer7] = { fx: availableEffects.LightRain };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.summer9] = { fx: availableEffects.HeavySnow };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall_warm1] = { fx: availableEffects.LightWind };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall_warm3] = { fx: availableEffects.LightClouds };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall_warm5] = { fx: availableEffects.StormClouds };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall_warm6] = { fx: joinEffects(availableEffects.Hail, availableEffects.StormClouds) };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall1] = { fx: availableEffects.ModerateWind };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall2] = { fx: availableEffects.Overcast };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall3] = { fx: joinEffects(availableEffects.LightFog, availableEffects.BlusterRain) };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall5] = { fx: availableEffects.LightRain };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall6] = { fx: availableEffects.ModerateClouds };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall7] = { fx: joinEffects(availableEffects.StormClouds, availableEffects.Lightning) };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall_cool2] = { fx: availableEffects.LightFog };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall_cool4] = { fx: availableEffects.StormClouds };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall_cool5] = { fx: availableEffects.HeavyWind };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.springfall_cool6] = { fx: availableEffects.HeavyWind };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.winter3] = { fx: availableEffects.WhiteoutSnow };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.winter4] = { fx: availableEffects.BlusterSnow };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.winter5] = { fx: availableEffects.LightSnow };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.winter6] = { fx: joinEffects(availableEffects.Overcast, availableEffects.ModerateWind) };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.winter7] = { fx: availableEffects.ModerateClouds };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.winter8] = { fx: joinEffects(availableEffects.Overcast, availableEffects.LightClouds) };
weatherOptions[0 /* Cold */][0 /* Barren */][descriptionCells.winter9] = { fx: availableEffects.BlusterSnow };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.summer1] = { fx: availableEffects.LightWind };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.summer2] = { fx: joinEffects(availableEffects.Overcast, availableEffects.BlusterWind) };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.summer4] = { fx: availableEffects.LightClouds };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.summer5] = { fx: joinEffects(availableEffects.LightClouds, availableEffects.LightWind) };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.summer6] = { fx: availableEffects.LightRain };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.summer7] = { fx: availableEffects.HeavyRain };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.summer9] = { fx: availableEffects.HeavySnow };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall_warm1] = { fx: availableEffects.LightWind };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall_warm3] = { fx: availableEffects.LightClouds };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall_warm5] = { fx: availableEffects.StormClouds };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall_warm6] = { fx: joinEffects(availableEffects.Hail, availableEffects.StormClouds) };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall1] = { fx: availableEffects.ModerateWind };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall2] = { fx: availableEffects.Overcast };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall3] = { fx: availableEffects.RollingFog };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall5] = { fx: availableEffects.LightRain };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall6] = { fx: availableEffects.ModerateClouds };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall7] = { fx: joinEffects(availableEffects.StormClouds, availableEffects.Lightning) };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall_cool1] = { fx: availableEffects.ModerateClouds };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall_cool2] = { fx: availableEffects.HeavyFog };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall_cool4] = { fx: availableEffects.StormClouds };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall_cool5] = { fx: availableEffects.HeavyWind };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.springfall_cool6] = { fx: availableEffects.HeavyWind };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.winter3] = { fx: availableEffects.HeavySnow };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.winter4] = { fx: availableEffects.Sleet };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.winter5] = { fx: availableEffects.HeavySnow };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.winter6] = { fx: joinEffects(availableEffects.Overcast, availableEffects.ModerateWind) };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.winter7] = { fx: availableEffects.HeavySnow };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.winter8] = { fx: joinEffects(availableEffects.Overcast, availableEffects.LightClouds) };
weatherOptions[0 /* Cold */][1 /* Modest */][descriptionCells.winter9] = { fx: availableEffects.BlusterSnow };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.summer1] = { fx: availableEffects.LightWind };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.summer2] = { fx: joinEffects(availableEffects.Overcast, availableEffects.BlusterWind) };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.summer3] = { fx: joinEffects(availableEffects.LightClouds, availableEffects.LightRain) };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.summer4] = { fx: availableEffects.LightClouds };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.summer5] = { fx: availableEffects.LightRain };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.summer6] = { fx: availableEffects.ModerateRain };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.summer7] = { fx: availableEffects.HeavyRain };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.summer9] = { fx: availableEffects.HeavySnow };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall_warm1] = { fx: availableEffects.LightWind };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall_warm2] = { fx: availableEffects.LightRain };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall_warm3] = { fx: availableEffects.LightClouds };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall_warm5] = { fx: availableEffects.ModerateRain };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall_warm6] = { fx: joinEffects(availableEffects.Hail, availableEffects.StormClouds) };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall1] = { fx: availableEffects.ModerateWind };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall2] = { fx: availableEffects.Overcast };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall3] = { fx: availableEffects.RollingFog };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall5] = { fx: availableEffects.LightRain };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall6] = { fx: availableEffects.ModerateRain };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall7] = { fx: joinEffects(availableEffects.BlusterRain, joinEffects(availableEffects.StormClouds, availableEffects.Lightning)) };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall_cool1] = { fx: availableEffects.ModerateClouds };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall_cool2] = { fx: availableEffects.HeavyFog };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall_cool4] = { fx: availableEffects.StormClouds };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall_cool5] = { fx: availableEffects.HeavyWind };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.springfall_cool6] = { fx: availableEffects.HeavyWind };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.winter3] = { fx: availableEffects.HeavySnow };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.winter4] = { fx: availableEffects.Sleet };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.winter5] = { fx: availableEffects.HeavySnow };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.winter6] = { fx: joinEffects(availableEffects.Overcast, availableEffects.ModerateWind) };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.winter7] = { fx: availableEffects.HeavySnow };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.winter8] = { fx: joinEffects(availableEffects.Overcast, availableEffects.LightClouds) };
weatherOptions[0 /* Cold */][2 /* Verdant */][descriptionCells.winter9] = { fx: availableEffects.ModerateSnow };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.summer1] = { fx: availableEffects.LightWind };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.summer2] = { fx: joinEffects(availableEffects.Overcast, availableEffects.BlusterWind) };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.summer4] = { fx: availableEffects.LightClouds };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.summer5] = { fx: joinEffects(availableEffects.LightClouds, availableEffects.LightWind) };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.summer6] = { fx: availableEffects.ModerateClouds };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.summer7] = { fx: availableEffects.LightRain };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.summer9] = { fx: availableEffects.Wildfire };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall_warm1] = { fx: availableEffects.LightWind };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall_warm3] = { fx: availableEffects.LightClouds };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall_warm5] = { fx: availableEffects.StormClouds };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall_warm6] = { fx: joinEffects(availableEffects.HeavyRain, availableEffects.Overcast) };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall1] = { fx: availableEffects.ModerateWind };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall2] = { fx: availableEffects.Overcast };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall3] = { fx: joinEffects(availableEffects.LightFog, availableEffects.BlusterRain) };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall5] = { fx: availableEffects.LightRain };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall6] = { fx: availableEffects.ModerateClouds };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall7] = { fx: joinEffects(availableEffects.StormClouds, availableEffects.Lightning) };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall_cool2] = { fx: availableEffects.LightFog };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall_cool4] = { fx: availableEffects.StormClouds };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall_cool5] = { fx: availableEffects.HeavyWind };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.springfall_cool6] = { fx: availableEffects.HeavyWind };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.winter2] = { fx: availableEffects.ModerateSnow };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.winter4] = { fx: joinEffects(availableEffects.LightRain, availableEffects.ModerateWind) };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.winter5] = { fx: availableEffects.LightSnow };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.winter6] = { fx: joinEffects(availableEffects.Overcast, availableEffects.ModerateWind) };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.winter7] = { fx: availableEffects.ModerateClouds };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.winter8] = { fx: joinEffects(availableEffects.Overcast, availableEffects.LightClouds) };
weatherOptions[1 /* Temperate */][0 /* Barren */][descriptionCells.winter9] = { fx: availableEffects.BlusterSnow };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.summer1] = { fx: availableEffects.LightWind };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.summer2] = { fx: joinEffects(availableEffects.Overcast, availableEffects.BlusterWind) };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.summer4] = { fx: availableEffects.LightClouds };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.summer5] = { fx: joinEffects(availableEffects.LightClouds, availableEffects.LightWind) };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.summer6] = { fx: availableEffects.LightRain };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.summer7] = { fx: availableEffects.HeavyRain };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.summer9] = { fx: joinEffects(availableEffects.StormClouds, joinEffects(availableEffects.Hail, joinEffects(availableEffects.HeavyWind, availableEffects.Lightning))) };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall_warm1] = { fx: availableEffects.LightWind };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall_warm3] = { fx: availableEffects.LightClouds };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall_warm5] = { fx: availableEffects.StormClouds };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall_warm6] = { fx: joinEffects(availableEffects.Hail, availableEffects.StormClouds) };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall1] = { fx: availableEffects.ModerateWind };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall2] = { fx: availableEffects.Overcast };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall3] = { fx: availableEffects.RollingFog };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall5] = { fx: availableEffects.LightRain };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall6] = { fx: availableEffects.ModerateClouds };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall7] = { fx: joinEffects(availableEffects.StormClouds, availableEffects.Lightning) };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall_cool1] = { fx: availableEffects.ModerateClouds };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall_cool2] = { fx: availableEffects.HeavyFog };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall_cool4] = { fx: availableEffects.StormClouds };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall_cool5] = { fx: availableEffects.HeavyWind };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.springfall_cool6] = { fx: availableEffects.HeavyWind };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.winter3] = { fx: availableEffects.HeavySnow };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.winter4] = { fx: availableEffects.Sleet };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.winter5] = { fx: availableEffects.HeavySnow };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.winter6] = { fx: joinEffects(availableEffects.Overcast, availableEffects.ModerateWind) };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.winter7] = { fx: availableEffects.HeavySnow };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.winter8] = { fx: joinEffects(availableEffects.Overcast, availableEffects.LightClouds) };
weatherOptions[1 /* Temperate */][1 /* Modest */][descriptionCells.winter9] = { fx: availableEffects.BlusterSnow };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.summer1] = { fx: availableEffects.LightWind };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.summer2] = { fx: joinEffects(availableEffects.Overcast, availableEffects.BlusterWind) };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.summer3] = { fx: joinEffects(availableEffects.LightClouds, availableEffects.LightRain) };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.summer4] = { fx: availableEffects.LightClouds };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.summer5] = { fx: availableEffects.LightRain };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.summer6] = { fx: availableEffects.ModerateRain };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.summer7] = { fx: availableEffects.HeavyRain };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.summer9] = { fx: availableEffects.HeavyWind };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall_warm1] = { fx: availableEffects.LightWind };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall_warm2] = { fx: availableEffects.LightRain };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall_warm3] = { fx: availableEffects.LightClouds };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall_warm5] = { fx: availableEffects.ModerateRain };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall_warm6] = { fx: joinEffects(availableEffects.Hail, availableEffects.StormClouds) };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall1] = { fx: availableEffects.ModerateWind };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall2] = { fx: availableEffects.Overcast };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall3] = { fx: availableEffects.RollingFog };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall5] = { fx: availableEffects.LightRain };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall6] = { fx: availableEffects.ModerateRain };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall7] = { fx: joinEffects(availableEffects.BlusterRain, joinEffects(availableEffects.StormClouds, availableEffects.Lightning)) };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall_cool1] = { fx: availableEffects.ModerateClouds };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall_cool2] = { fx: availableEffects.HeavyFog };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall_cool4] = { fx: availableEffects.StormClouds };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall_cool5] = { fx: availableEffects.HeavyWind };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.springfall_cool6] = { fx: availableEffects.HeavyWind };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.winter3] = { fx: availableEffects.HeavySnow };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.winter4] = { fx: availableEffects.Sleet };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.winter5] = { fx: availableEffects.HeavySnow };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.winter6] = { fx: joinEffects(availableEffects.Overcast, availableEffects.ModerateWind) };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.winter7] = { fx: availableEffects.HeavySnow };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.winter8] = { fx: joinEffects(availableEffects.Overcast, availableEffects.LightClouds) };
weatherOptions[1 /* Temperate */][2 /* Verdant */][descriptionCells.winter9] = { fx: availableEffects.ModerateSnow };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.summer1] = { fx: availableEffects.LightWind };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.summer2] = { fx: availableEffects.DustStorm };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.summer4] = { fx: availableEffects.LightClouds };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.summer5] = { fx: joinEffects(availableEffects.LightClouds, availableEffects.LightWind) };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.summer6] = { fx: availableEffects.ModerateClouds };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.summer7] = { fx: availableEffects.LightRain };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.summer9] = { fx: availableEffects.HeavyWind };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall_warm1] = { fx: availableEffects.LightWind };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall_warm3] = { fx: availableEffects.LightClouds };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall_warm5] = { fx: availableEffects.StormClouds };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall_warm6] = { fx: joinEffects(availableEffects.HeavyRain, availableEffects.Overcast) };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall1] = { fx: availableEffects.ModerateWind };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall2] = { fx: availableEffects.Overcast };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall3] = { fx: joinEffects(availableEffects.LightFog, availableEffects.BlusterRain) };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall5] = { fx: availableEffects.LightRain };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall6] = { fx: availableEffects.ModerateClouds };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall7] = { fx: joinEffects(availableEffects.StormClouds, availableEffects.Lightning) };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall_cool2] = { fx: availableEffects.LightFog };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall_cool4] = { fx: availableEffects.StormClouds };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall_cool5] = { fx: availableEffects.HeavyWind };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.springfall_cool6] = { fx: availableEffects.HeavyWind };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.winter3] = { fx: joinEffects(availableEffects.StormClouds, availableEffects.Lightning) };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.winter4] = { fx: joinEffects(availableEffects.LightRain, availableEffects.ModerateWind) };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.winter5] = { fx: availableEffects.BlusterRain };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.winter6] = { fx: joinEffects(availableEffects.Overcast, availableEffects.ModerateWind) };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.winter7] = { fx: availableEffects.ModerateClouds };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.winter8] = { fx: joinEffects(availableEffects.Overcast, availableEffects.LightClouds) };
weatherOptions[2 /* Hot */][0 /* Barren */][descriptionCells.winter9] = { fx: joinEffects(availableEffects.BlusterRain, availableEffects.ModerateWind) };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.summer1] = { fx: availableEffects.LightWind };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.summer2] = { fx: availableEffects.HeavyWind };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.summer4] = { fx: availableEffects.LightClouds };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.summer5] = { fx: joinEffects(availableEffects.LightClouds, availableEffects.LightWind) };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.summer6] = { fx: availableEffects.LightRain };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.summer7] = { fx: availableEffects.HeavyRain };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.summer9] = { fx: availableEffects.Wildfire };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall_warm1] = { fx: availableEffects.LightWind };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall_warm3] = { fx: availableEffects.LightClouds };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall_warm5] = { fx: availableEffects.StormClouds };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall_warm6] = { fx: joinEffects(availableEffects.StormClouds, availableEffects.Lightning) };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall1] = { fx: availableEffects.ModerateWind };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall2] = { fx: availableEffects.Overcast };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall3] = { fx: availableEffects.RollingFog };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall5] = { fx: availableEffects.LightRain };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall6] = { fx: availableEffects.ModerateClouds };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall7] = { fx: joinEffects(availableEffects.StormClouds, availableEffects.Lightning) };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall_cool1] = { fx: availableEffects.ModerateClouds };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall_cool2] = { fx: availableEffects.HeavyFog };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall_cool4] = { fx: availableEffects.StormClouds };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall_cool5] = { fx: availableEffects.HeavyWind };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.springfall_cool6] = { fx: availableEffects.HeavyWind };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.winter3] = { fx: availableEffects.HeavyRain };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.winter4] = { fx: availableEffects.ModerateRain };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.winter5] = { fx: availableEffects.HeavyRain };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.winter6] = { fx: joinEffects(availableEffects.Overcast, availableEffects.ModerateWind) };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.winter7] = { fx: availableEffects.LightRain };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.winter8] = { fx: joinEffects(availableEffects.Overcast, availableEffects.LightClouds) };
weatherOptions[2 /* Hot */][1 /* Modest */][descriptionCells.winter9] = { fx: joinEffects(availableEffects.LightRain, availableEffects.ModerateWind) };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.summer1] = { fx: availableEffects.LightWind };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.summer2] = { fx: joinEffects(availableEffects.Overcast, availableEffects.BlusterWind) };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.summer3] = { fx: joinEffects(availableEffects.LightClouds, availableEffects.LightRain) };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.summer4] = { fx: availableEffects.LightClouds };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.summer5] = { fx: availableEffects.LightRain };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.summer6] = { fx: availableEffects.ModerateRain };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.summer7] = { fx: availableEffects.HeavyRain };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.summer9] = { fx: joinEffects(availableEffects.StormClouds, availableEffects.HeavyRain) };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall_warm1] = { fx: availableEffects.LightWind };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall_warm2] = { fx: availableEffects.LightRain };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall_warm3] = { fx: availableEffects.LightClouds };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall_warm5] = { fx: availableEffects.ModerateRain };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall_warm6] = { fx: availableEffects.HeavyRain };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall1] = { fx: availableEffects.ModerateWind };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall2] = { fx: availableEffects.Overcast };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall3] = { fx: availableEffects.RollingFog };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall5] = { fx: availableEffects.LightRain };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall6] = { fx: availableEffects.ModerateRain };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall7] = { fx: joinEffects(availableEffects.BlusterRain, joinEffects(availableEffects.StormClouds, availableEffects.Lightning)) };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall_cool1] = { fx: availableEffects.ModerateClouds };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall_cool2] = { fx: availableEffects.HeavyFog };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall_cool4] = { fx: availableEffects.StormClouds };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall_cool5] = { fx: availableEffects.HeavyWind };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.springfall_cool6] = { fx: availableEffects.HeavyWind };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.winter3] = { fx: availableEffects.HeavyRain };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.winter4] = { fx: joinEffects(availableEffects.ModerateRain, availableEffects.ModerateWind) };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.winter5] = { fx: availableEffects.HeavyRain };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.winter6] = { fx: joinEffects(availableEffects.Overcast, availableEffects.ModerateWind) };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.winter7] = { fx: availableEffects.HeavyRain };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.winter8] = { fx: joinEffects(availableEffects.Overcast, availableEffects.LightClouds) };
weatherOptions[2 /* Hot */][2 /* Verdant */][descriptionCells.winter9] = { fx: joinEffects(availableEffects.ModerateRain, availableEffects.ModerateWind) };

// src/weather/WeatherData.ts
var Icons = { Fall: "fall", Winter: "winter", Spring: "spring", Summer: "summer" };
var WeatherData = class {
  date;
  season;
  // which season we were in (i.e. actually using for weather)... note that the season may not match the hex flower if manualOnly is true
  humidity;
  // the humidity selection
  climate;
  // the climate selection
  hexFlowerCell;
  // number of the cell in the hex flower
  temperature;
  // the temperature (with random variation) in F
  nightCity = null;
  manualOnly;
  // was this set manually to an invalid local weather... if yes, the next generation will reset to a starting point
  constructor(date, season, humidity, climate, hexFlowerCell, temperature) {
    this.date = date;
    this.season = season;
    this.humidity = humidity;
    this.climate = climate;
    this.hexFlowerCell = hexFlowerCell;
    this.temperature = temperature;
    this.manualOnly = false;
  }
  // getters
  get simpleCalendarSeason() {
    const icon = this.date?.currentSeason?.icon || "";
    const seasons = {
      [Icons.Fall]: 2 /* Fall */,
      [Icons.Winter]: 3 /* Winter */,
      [Icons.Spring]: 0 /* Spring */,
      [Icons.Summer]: 1 /* Summer */
    };
    return seasons[icon] !== void 0 ? seasons[icon] : null;
  }
  getTemperature = (useCelsius) => {
    if (this.temperature === null)
      return "";
    if (useCelsius)
      return Math.floor((this.temperature - 32) * 5 / 9) + "\xB0C";
    else
      return this.temperature + "\xB0F";
  };
  getDescription = () => {
    if (this.nightCity) return this.nightCity.condition;
    if (this.climate == null || this.humidity == null || this.hexFlowerCell == null)
      return "";
    return weatherDescriptions[this.climate][this.humidity][this.hexFlowerCell];
  };
  /** makes sure the climate, humidity, and cell are valid */
  static validateWeatherParameters = (climate, humidity, hexFlowerCell) => {
    if (climate == null || !Object.values(Climate).includes(climate))
      return false;
    if (humidity == null || !Object.values(Humidity).includes(humidity))
      return false;
    if (hexFlowerCell == null || !/^\d+$/.test(hexFlowerCell) || hexFlowerCell < 0 || hexFlowerCell > 36)
      return false;
    return true;
  };
};

// src/applications/CustomMessageSettingsApplication.ts
var NUM_CLIMATES = 3;
var NUM_HUMIDITY = 3;
var NUM_WEATHER = 37;
var CustomMessageSettingsApplication = class extends FormApplication {
  _flattenedDescriptions = [];
  constructor(object, options) {
    super(object, options);
    const climates = [
      localize("options.climate.cold"),
      localize("options.climate.temperate"),
      localize("options.climate.hot")
    ];
    const humidities = [
      localize("options.humidity.barren"),
      localize("options.humidity.modest"),
      localize("options.humidity.verdant")
    ];
    for (let c = 0; c < weatherDescriptions.length; c++) {
      for (let h = 0; h < weatherDescriptions[c].length; h++) {
        for (let d = 0; d < weatherDescriptions[c][h].length; d++) {
          this._flattenedDescriptions.push({
            climate: climates[c],
            climateId: c,
            humidity: humidities[h],
            humidityId: h,
            description: weatherDescriptions[c][h][d],
            descriptionId: d,
            currentText: ""
          });
        }
      }
    }
  }
  // window options; called by parent class
  static get defaultOptions() {
    const options = super.defaultOptions;
    options.template = `modules/${module_default.id}/templates/custom-message-settings.hbs`;
    return options;
  }
  async getData() {
    const currentText = ModuleSettings.get("customChatMessages" /* customChatMessages */);
    for (let i = 0; i < this._flattenedDescriptions.length; i++) {
      this._flattenedDescriptions[i].currentText = currentText[this._flattenedDescriptions[i].climateId][this._flattenedDescriptions[i].humidityId][this._flattenedDescriptions[i].descriptionId];
    }
    return {
      weatherDescriptions: this._flattenedDescriptions
    };
  }
  async _updateObject(_event, formData) {
    const chatMessages = new Array(NUM_CLIMATES).fill("").map(() => new Array(NUM_HUMIDITY).fill("").map(() => new Array(NUM_WEATHER).fill("")));
    for (let i = 0; i < this._flattenedDescriptions.length; i++) {
      chatMessages[this._flattenedDescriptions[i].climateId][this._flattenedDescriptions[i].humidityId][this._flattenedDescriptions[i].descriptionId] = formData["v-" + i];
    }
    await ModuleSettings.set("customChatMessages" /* customChatMessages */, chatMessages);
  }
};

// src/settings/ModuleSettings.ts
var ModuleSettings = class _ModuleSettings {
  static isSettingValueEmpty(setting) {
    return Object.keys(setting).length === 0 || setting === null || setting === void 0;
  }
  static get(setting) {
    if (!game.settings.settings.has(`${module_default.id}.${setting}`)) return void 0;
    if (setting === "lastWeatherData" /* lastWeatherData */) {
      const loaded = game.settings.get(module_default.id, setting);
      if (loaded) {
        if (!WeatherData.validateWeatherParameters(loaded.climate, loaded.humidity, loaded.hexFlowerCell)) {
          return null;
        } else {
          return new WeatherData(loaded.date, loaded.season, loaded.humidity, loaded.climate, loaded.hexFlowerCell, loaded.temperature);
        }
      } else {
        return null;
      }
    } else if (setting === "forecasts" /* forecasts */) {
      const loaded = game.settings.get(module_default.id, setting);
      const cleaned = {};
      for (const key in loaded) {
        cleaned[key] = new Forecast(loaded[key].timestamp, loaded[key].climate, loaded[key].humidity, loaded[key].hexFlowerCell);
      }
      return cleaned;
    } else {
      if (game.settings.get(module_default.id, setting) instanceof Boolean) {
        return game.settings.get(module_default.id, setting).valueOf();
      } else {
        return game.settings.get(module_default.id, setting);
      }
    }
  }
  static async set(setting, value) {
    if (!isClientGM()) {
      if (_ModuleSettings.menuParams.find(({ settingID }) => settingID === setting) || _ModuleSettings.displayParams.find(({ settingID }) => settingID === setting) || _ModuleSettings.internalParams.find(({ settingID }) => settingID === setting))
        return;
    }
    await game.settings.set(module_default.id, setting, value);
  }
  static register(settingKey, settingConfig) {
    game.settings.register(module_default.id, settingKey, settingConfig);
  }
  static registerMenu(settingKey, settingConfig) {
    game.settings.registerMenu(module_default.id, settingKey, settingConfig);
  }
  // these are global menus (shown at top)
  static menuParams = [
    // couldn't get this to work because it creates a new instance but I can't figure out how to attach it to the weatherInstance variable in main.js
    // {
    //     settingID: ModuleSettingKeys.showApplication,
    //     name: '',
    //     label: 'Open Simple Weather',
    //     hint: 'Reopen the main window if closed',
    //     icon: "fa fa-calendar",
    //     type: WeatherApplication,
    // },
    {
      settingID: "mySettingsMenu",
      name: "settings.customWeather",
      label: "swr.settings.customWeatherButton",
      // localized by Foundry
      hint: "settings.customWeatherHelp",
      icon: "fas fa-bars",
      // A Font Awesome icon used in the submenu button
      type: CustomMessageSettingsApplication
    }
  ];
  // these are local menus (shown at top)
  static localMenuParams = [];
  // these are globals shown in the options
  // name and hint should be the id of a localization string
  static displayParams = [
    {
      settingID: "outputWeatherChat" /* outputWeatherToChat */,
      name: "settings.outputWeatherToChat",
      hint: "settings.outputWeatherToChatHelp",
      default: true,
      type: Boolean
    },
    {
      settingID: "outputDateToChat" /* outputDateToChat */,
      name: "settings.outputDateToChat",
      hint: "settings.outputDateToChatHelp",
      default: false,
      type: Boolean
    },
    {
      settingID: "publicChat" /* publicChat */,
      name: "settings.publicChat",
      hint: "settings.publicChatHelp",
      default: true,
      type: Boolean
    },
    {
      settingID: "dialogDisplay" /* dialogDisplay */,
      name: "settings.dialogDisplay",
      hint: "settings.dialogDisplayHelp",
      default: true,
      type: Boolean
    },
    {
      settingID: "useFX" /* useFX */,
      name: "settings.useFX",
      hint: "settings.useFXHelp",
      requiresReload: true,
      type: String,
      choices: {
        "off": "swr.settings.options.useFX.choices.off",
        // localized by Foundry
        "core": "swr.settings.options.useFX.choices.core",
        // localized by Foundry
        "fxmaster": "swr.settings.options.useFX.choices.fxmaster"
        // localized by Foundry
      },
      default: "off"
    },
    {
      settingID: "FXByScene" /* FXByScene */,
      name: "settings.FXByScene",
      hint: "settings.FXBySceneHelp",
      requiresReload: true,
      type: Boolean,
      default: false
    },
    {
      settingID: "attachToCalendar" /* attachToCalendar */,
      name: "settings.attachToCalendar",
      hint: "settings.attachToCalendarHelp",
      default: false,
      requiresReload: true,
      type: Boolean
    },
    {
      settingID: "storeInSCNotes" /* storeInSCNotes */,
      name: "settings.storeInSCNotes",
      hint: "settings.storeInSCNotesHelp",
      default: false,
      requiresReload: false,
      type: Boolean
    },
    {
      settingID: "useForecasts" /* useForecasts */,
      name: "settings.useForecasts",
      hint: "settings.useForecastsHelp",
      default: true,
      requiresReload: true,
      type: Boolean
    }
  ];
  // these are client-specific and displayed in settings
  static localDisplayParams = [
    {
      settingID: "useCelsius" /* useCelsius */,
      name: "settings.useCelsius",
      hint: "settings.useCelsiusHelp",
      default: false,
      type: Boolean
    },
    {
      settingID: "playSound" /* playSound */,
      name: "settings.playSound",
      hint: "settings.playSoundHelp",
      default: true,
      requiresReload: true,
      type: Boolean
    },
    // {
    //   settingID: ModuleSettingKeys.normalizeVolume,
    //   name: 'settings.normalizeVolume',
    //   hint: 'settings.normalizeVolumeHelp',
    //   default: true,
    //   requiresReload: true,
    //   type: Boolean,
    // },
    {
      settingID: "soundVolume" /* soundVolume */,
      name: "settings.soundVolume",
      hint: "settings.soundVolumeHelp",
      default: 0.5,
      requiresReload: true,
      type: new foundry.data.fields.NumberField({ nullable: false, min: 0, max: 100, step: 1, initial: 50 })
    }
  ];
  // these are globals only used internally
  static internalParams = [
    {
      settingID: "activeFXMParticleEffects" /* activeFXMParticleEffects */,
      name: "Active FX particle effects",
      type: Array,
      default: []
    },
    {
      settingID: "activeFXMFilterEffects" /* activeFXMFilterEffects */,
      name: "Active FX filter effects",
      type: Array,
      default: []
    },
    {
      settingID: "lastWeatherData" /* lastWeatherData */,
      name: "Last weather data",
      type: Object,
      default: null
    },
    {
      settingID: "season" /* season */,
      name: "Last season",
      type: Number,
      default: 0
    },
    {
      settingID: "seasonSync" /* seasonSync */,
      name: "Season sync",
      type: Boolean,
      default: true
    },
    {
      settingID: "biome" /* biome */,
      name: "Last biome",
      type: String,
      default: ""
    },
    {
      settingID: "climate" /* climate */,
      name: "Last climate",
      type: Number,
      default: 0
    },
    {
      settingID: "humidity" /* humidity */,
      name: "Last humidity",
      type: Number,
      default: 0
    },
    {
      settingID: "manualPause" /* manualPause */,
      name: "Manual pause",
      type: Boolean,
      default: false
    },
    {
      settingID: "customChatMessages" /* customChatMessages */,
      name: "Custom chat messages",
      type: Array,
      default: new Array(Object.keys(Climate).length / 2).fill("").map(() => new Array(Object.keys(Humidity).length / 2).fill("").map(() => new Array(37).fill("")))
    },
    {
      settingID: "forecasts" /* forecasts */,
      name: "Forecasts",
      type: Object,
      default: {}
    },
    {
      settingID: "previousVersion" /* previousVersion */,
      name: "Previous version",
      type: String,
      default: ""
    }
  ];
  // these are client-specific only used internally
  static localInternalParams = [
    {
      settingID: "fxActive" /* fxActive */,
      name: "FX Active",
      type: Object,
      default: true
    },
    {
      settingID: "windowPosition" /* windowPosition */,
      name: "Window Position",
      type: Object,
      default: null
    },
    {
      settingID: "displayOptions" /* displayOptions */,
      name: "Display Options",
      type: Object,
      default: {
        dateBox: true,
        weatherBox: false,
        seasonBar: false,
        biomeBar: false
      }
    }
  ];
  static registerSettings() {
    for (let i = 0; i < _ModuleSettings.menuParams.length; i++) {
      const { settingID, ...settings } = _ModuleSettings.menuParams[i];
      _ModuleSettings.registerMenu(settingID, {
        ...settings,
        name: settings.name ? localize(settings.name) : "",
        hint: settings.hint ? localize(settings.hint) : "",
        restricted: true
      });
    }
    for (let i = 0; i < _ModuleSettings.localMenuParams.length; i++) {
      const { settingID, ...settings } = _ModuleSettings.localMenuParams[i];
      _ModuleSettings.registerMenu(settingID, {
        ...settings,
        name: settings.name ? localize(settings.name) : "",
        hint: settings.hint ? localize(settings.hint) : "",
        restricted: false
      });
    }
    for (let i = 0; i < _ModuleSettings.displayParams.length; i++) {
      const { settingID, ...settings } = _ModuleSettings.displayParams[i];
      _ModuleSettings.register(settingID, {
        ...settings,
        name: settings.name ? localize(settings.name) : "",
        hint: settings.hint ? localize(settings.hint) : "",
        scope: "world",
        config: true
      });
    }
    for (let i = 0; i < _ModuleSettings.localDisplayParams.length; i++) {
      const { settingID, ...settings } = _ModuleSettings.localDisplayParams[i];
      _ModuleSettings.register(settingID, {
        ...settings,
        name: settings.name ? localize(settings.name) : "",
        hint: settings.hint ? localize(settings.hint) : "",
        scope: "client",
        config: true
      });
    }
    for (let i = 0; i < _ModuleSettings.internalParams.length; i++) {
      const { settingID, ...settings } = _ModuleSettings.internalParams[i];
      _ModuleSettings.register(settingID, {
        ...settings,
        scope: "world",
        config: false,
        restricted: true
      });
    }
    for (let i = 0; i < _ModuleSettings.localInternalParams.length; i++) {
      const { settingID, ...settings } = _ModuleSettings.localInternalParams[i];
      _ModuleSettings.register(settingID, {
        ...settings,
        scope: "client",
        config: false,
        restricted: false
      });
    }
  }
};

// src/utils/versionUtils.ts
var VersionUtils = class {
  static sortSemver(versionList) {
    return versionList.sort(this.compareSemver);
  }
  static isMoreRecent(current, check) {
    const sortedVersions = this.sortSemver([current, check]);
    return sortedVersions.indexOf(current) === 0;
  }
  static compareSemver(a, b) {
    let i, diff;
    const regExStrip0 = /^[vV]|(\.0+)+$/;
    const segmentsA = a.replace(regExStrip0, "").split(".");
    const segmentsB = b.replace(regExStrip0, "").split(".");
    const l = Math.min(segmentsA.length, segmentsB.length);
    for (i = 0; i < l; i++) {
      diff = parseInt(segmentsB[i], 10) - parseInt(segmentsA[i], 10);
      if (diff) {
        return diff;
      }
    }
    return segmentsB.length - segmentsA.length;
  }
};

// src/window/windowDrag.ts
var WindowDrag = class {
  _parent;
  mouseMoveCallback = (moveEvent) => {
    this.mouseMove(moveEvent);
  };
  start(parent, mouseUpCallback) {
    this._parent = parent;
    document.addEventListener("mousemove", this.mouseMoveCallback);
    document.addEventListener("mouseup", () => {
      document.removeEventListener("mousemove", this.mouseMoveCallback);
      const rect = this._parent.getBoundingClientRect();
      mouseUpCallback({
        bottom: window.innerHeight - rect.bottom,
        left: rect.left
      });
    }, { once: true });
  }
  mouseMove(event) {
    this._parent.style.top = this._parent.offsetTop + (event.movementY || 0) + "px";
    this._parent.style.left = this._parent.offsetLeft + (event.movementX || 0) + "px";
    this._parent.style.bottom = "";
    this._parent.style.position = "fixed";
    this._parent.style.zIndex = "100";
  }
};

// src/weather/manualWeather.ts
var manualOptionsBySeason = {
  [0 /* Spring */]: {
    [0 /* Cold */]: {
      [0 /* Barren */]: [
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool1 },
        // clear sky
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm1 },
        // windy
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm5 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall3 },
        // light rain
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter9 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [1 /* Modest */]: [
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall4 },
        // clear sky
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm1 },
        // windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool4 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer7 },
        // light rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [2 /* Verdant */]: [
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm4 },
        // clear sky
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm1 },
        // windy
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool4 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer7 },
        // light rain
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ]
    },
    [1 /* Temperate */]: {
      [0 /* Barren */]: [
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool1 },
        // clear sky
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm1 },
        // windy
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm5 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer7 },
        // light rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter9 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [1 /* Modest */]: [
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm4 },
        // clear sky
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm1 },
        // windy
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool4 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer7 },
        // light rain
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [2 /* Verdant */]: [
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm4 },
        // clear sky
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm1 },
        // windy
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool4 },
        // dark storm clouds
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm2 },
        // light rain
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall6 },
        // steady rain
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm5 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ]
    },
    [2 /* Hot */]: {
      [0 /* Barren */]: [
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool1 },
        // clear sky
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm1 },
        // windy
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm5 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer7 },
        // light rain
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter9 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [1 /* Modest */]: [
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm4 },
        // clear sky
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm1 },
        // windy
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool4 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer7 },
        // light rain
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm6 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [2 /* Verdant */]: [
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm4 },
        // clear sky
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm1 },
        // windy
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool4 },
        // dark storm clouds
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm2 },
        // light rain
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall6 },
        // steady rain
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm5 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ]
    }
  },
  [1 /* Summer */]: {
    [0 /* Cold */]: {
      [0 /* Barren */]: [
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer3 },
        // clear sky
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer5 },
        // light clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer6 },
        // gray skies
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer1 },
        // windy
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer2 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer7 },
        // light rain
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer9 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [1 /* Modest */]: [
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer3 },
        // clear sky
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer5 },
        // light clouds
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer1 },
        // windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer2 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer6 },
        // light rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer9 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [2 /* Verdant */]: [
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer1 },
        // clear sky
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer4 },
        // light clouds
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm1 },
        // windy
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool4 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer5 },
        // light rain
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer6 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer9 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ]
    },
    [1 /* Temperate */]: {
      [0 /* Barren */]: [
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer3 },
        // clear sky
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer4 },
        // light clouds
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer6 },
        // gray skies
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer1 },
        // windy
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm5 },
        // dark storm clouds
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer7 },
        // light rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter9 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [1 /* Modest */]: [
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer3 },
        // clear sky
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer4 },
        // light clouds
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer1 },
        // windy
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool4 },
        // dark storm clouds
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer6 },
        // light rain
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [2 /* Verdant */]: [
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer1 },
        // clear sky
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer4 },
        // light clouds
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer9 },
        // windy
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer2 },
        // dark storm clouds
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer5 },
        // light rain
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer6 },
        // steady rain
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ]
    },
    [2 /* Hot */]: {
      [0 /* Barren */]: [
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer3 },
        // clear sky
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer5 },
        // light clouds
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer6 },
        // gray skies
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm1 },
        // windy
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm5 },
        // dark storm clouds
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer7 },
        // light rain
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter9 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [1 /* Modest */]: [
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer3 },
        // clear sky
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer5 },
        // light clouds
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer2 },
        // windy
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool4 },
        // dark storm clouds
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer6 },
        // light rain
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [2 /* Verdant */]: [
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer1 },
        // clear sky
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer4 },
        // light clouds
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall2 },
        // gray skies
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm1 },
        // windy
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer2 },
        // dark storm clouds
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer5 },
        // light rain
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer6 },
        // steady rain
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ]
    }
  },
  // copied from spring below
  [2 /* Fall */]: {
    [0 /* Cold */]: {
      [0 /* Barren */]: [],
      [1 /* Modest */]: [],
      [2 /* Verdant */]: []
    },
    [1 /* Temperate */]: {
      [0 /* Barren */]: [],
      [1 /* Modest */]: [],
      [2 /* Verdant */]: []
    },
    [2 /* Hot */]: {
      [0 /* Barren */]: [],
      [1 /* Modest */]: [],
      [2 /* Verdant */]: []
    }
  },
  [3 /* Winter */]: {
    [0 /* Cold */]: {
      [0 /* Barren */]: [
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter1 },
        // clear sky
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter8 },
        // light clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter7 },
        // gray skies
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter6 },
        // windy
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm5 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall3 },
        // light rain
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter4 },
        // light snow
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [1 /* Modest */]: [
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter1 },
        // clear sky
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter6 },
        // gray skies
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter6 },
        // windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool4 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer7 },
        // light rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter9 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [2 /* Verdant */]: [
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter3 },
        // clear sky
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter8 },
        // gray skies
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter6 },
        // windy
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool4 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer7 },
        // light rain
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ]
    },
    [1 /* Temperate */]: {
      [0 /* Barren */]: [
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter3 },
        // clear sky
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter8 },
        // gray skies
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter9 },
        // windy
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm5 },
        // dark storm clouds
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter4 },
        // light rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.summer7 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter9 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [1 /* Modest */]: [
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter1 },
        // clear sky
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter8 },
        // gray skies
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter9 },
        // windy
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool4 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer7 },
        // light rain
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall5 },
        // steady rain
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter4 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter9 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter5 },
        // heavy snow
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [2 /* Verdant */]: [
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter1 },
        // clear sky
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter8 },
        // gray skies
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm1 },
        // windy
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool4 },
        // dark storm clouds
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm2 },
        // light rain
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall6 },
        // steady rain
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter4 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter5 },
        // heavy snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ]
    },
    [2 /* Hot */]: {
      [0 /* Barren */]: [
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter1 },
        // clear sky
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter6 },
        // gray skies
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter6 },
        // windy
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm5 },
        // dark storm clouds
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter4 },
        // light rain
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // steady rain
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy rain
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter9 },
        // heavy snow
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [1 /* Modest */]: [
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter1 },
        // clear sky
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter6 },
        // gray skies
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter6 },
        // windy
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm5 },
        // dark storm clouds
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.summer7 },
        // light rain
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter4 },
        // steady rain
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter5 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 2 /* Hot */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 1 /* Temperate */, humidity: 1 /* Modest */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ],
      [2 /* Verdant */]: [
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter1 },
        // clear sky
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm3 },
        // light clouds
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter6 },
        // gray skies
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter6 },
        // windy
        { climate: 2 /* Hot */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_warm5 },
        // dark storm clouds
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm2 },
        // light rain
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter4 },
        // steady rain
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter5 },
        // heavy rain
        { climate: 1 /* Temperate */, humidity: 0 /* Barren */, hexCell: descriptionCells.springfall_cool2 },
        // light fog
        { climate: 0 /* Cold */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall3 },
        // fog banks
        { climate: 2 /* Hot */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_cool2 },
        // heavy fog
        { climate: 0 /* Cold */, humidity: 0 /* Barren */, hexCell: descriptionCells.winter5 },
        // light snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.winter9 },
        // moderate snow, windy
        { climate: 0 /* Cold */, humidity: 1 /* Modest */, hexCell: descriptionCells.winter3 },
        // heavy snow
        { climate: 1 /* Temperate */, humidity: 2 /* Verdant */, hexCell: descriptionCells.springfall_warm6 }
        // hail
      ]
    }
  }
};
manualOptionsBySeason[2 /* Fall */] = manualOptionsBySeason[0 /* Spring */];
var manualDescriptions = [
  "Clear sky",
  "Light clouds",
  "Gray skies",
  "Windy",
  "Storm clouds",
  "Light rain",
  "Moderate rain",
  "Heavy rain",
  "Light fog",
  "Fog banks",
  "Heavy fog",
  "Light snow",
  "Moderate snow",
  "Heavy snow",
  "Hail"
];
var getManualOptionsBySeason = (season, climate, humidity) => {
  if (season == null || climate == null || humidity === null) return [];
  return manualOptionsBySeason[season][climate][humidity].map((option, i) => ({
    value: i.toString(),
    // TODO - consider an option to show the full descriptions... but note there will be some duplicates
    //  could rework some of those to give more options, I guess
    // text: weatherDescriptions[option.climate as number][option.humidity as number][option.hexCell],
    text: manualDescriptions[i],
    weather: option,
    temperature: weatherTemperatures[option.climate][option.humidity][option.hexCell],
    // calculate validity; valid if climate and humidity match the request and the cell is legit for the season
    valid: option.climate === climate && option.humidity === humidity && cellValidForSeason(season, option.hexCell)
  }));
};

// src/weather/weatherGeneration.ts
init_nightCityRules();
var GenerateWeather = class {
  static generateWeather = async function(_climate, _humidity, season, today, _yesterday, _forForecast = false, _forceRegenerate = false) {
    if (!today) throw new Error("Night City Weather requires a calendar date");
    const result = generateNightCityWeather({ year: today.year, month: today.month, day: today.day });
    const data = new WeatherData(today, season, null, null, null, result.fahrenheit);
    data.nightCity = result;
    return data;
  };
  /** Temporary compatibility path for the original manual UI. The rebuilt manual
   *  form must replace this before release; do not silently use hex-cell options. */
  static createManual = function() {
    throw new Error("Night City seasonal manual selection is not yet connected");
  };
  static createSpecificWeather = function() {
    throw new Error("Hex-cell weather selection is disabled in Night City Edition");
  };
};

// src/settings/SceneSettings.ts
var SceneSettings = class _SceneSettings {
  static _currentScene;
  static get currentScene() {
    return _SceneSettings._currentScene;
  }
  static set currentScene(scene) {
    _SceneSettings._currentScene = scene || game.scenes?.active || null;
  }
  static isSettingValueEmpty(setting) {
    return Object.keys(setting).length === 0 || setting === null || setting === void 0;
  }
  static get(setting, scene) {
    const sceneToUse = scene || _SceneSettings._currentScene;
    let value = sceneToUse?.getFlag(module_default.id, setting);
    if (value === void 0) {
      value = _SceneSettings.params.find((p) => p.settingID === setting)?.default;
      void _SceneSettings.set(setting, value);
    }
    return value;
  }
  static async set(setting, value, scene) {
    if (!isClientGM()) {
      return;
    }
    const sceneToUse = scene || _SceneSettings._currentScene;
    if (!sceneToUse) {
      throw new Error("Tried to save scene setting but no active scene");
    }
    await sceneToUse?.setFlag(module_default.id, setting, value);
  }
  static params = [
    {
      settingID: "swr-fxActive" /* fxActive */,
      default: true
    }
  ];
};

// src/weather/WeatherEffects.ts
function nightCityFX(condition) {
  const c = condition.toLowerCase();
  if (c === "clear" || c === "overcast" || c === "flooding" || c === "blackout") return { core: { effect: "" }, fxMaster: [] };
  const tint = c.includes("blood") ? "#b42e3a" : c.includes("acid") ? "#70d75a" : "#ffffff";
  const heavy = c.includes("heavy") || c.includes("deadly");
  const type = c.includes("sleet") ? "snow" : c.includes("dust") || c.includes("ash") || c.includes("smog") || c.includes("windstorm") ? "fog" : "rain";
  return { core: { effect: type === "snow" ? "snow" : type === "rain" ? "rain" : "" }, fxMaster: [{ style: 1, type, options: { scale: 1, direction: 90, speed: heavy ? 1.6 : 1, lifetime: 1, density: heavy ? 0.6 : 0.3, alpha: 0.85, tint: { value: tint, apply: tint !== "#ffffff" }, belowTokens: true } }] };
}
var weatherEffects;
function updateWeatherEffects(effects) {
  weatherEffects = effects;
}
var WeatherEffects = class {
  _sceneReady;
  // we don't want to try to activate effects before the scene is ready
  firstRefresh;
  // is this the first refresh of fxActive after scene becomes ready?
  _useFX;
  _fxActive;
  _lastWeatherData;
  // we save it so we can toggle back on 
  _activeFXMParticleEffects = [];
  // names of the active particle effects (so we can turn off)
  _activeFXMFilterEffects = [];
  // names of the active filter effects (so we can turn off)
  constructor() {
    if (ModuleSettings.get("FXByScene" /* FXByScene */)) {
      this._fxActive = false;
    } else {
      this._fxActive = ModuleSettings.get("fxActive" /* fxActive */);
    }
    this._useFX = ModuleSettings.get("useFX" /* useFX */);
    if (this._useFX === "fxmaster") {
      const fxVersion = game.modules.get("fxmaster")?.version;
      if (!fxVersion || !game.modules.get("fxmaster")?.active) {
        this._useFX = "off";
        ui.notifications?.error("Disabling FXMaster because module not present");
      } else if (fxVersion !== "3.0.0" && !VersionUtils.isMoreRecent(fxVersion, "3.0.0")) {
        if (isClientGM()) {
          ui.notifications?.error("FX Master found, but version prior to v3.0.0. Make sure the latest version of FX Master is installed to use for weather effects.");
          ui.notifications?.error("Version found: " + fxVersion);
        }
      }
    }
    this._activeFXMParticleEffects = ModuleSettings.get("activeFXMParticleEffects" /* activeFXMParticleEffects */);
    this._sceneReady = false;
    this.firstRefresh = true;
  }
  // are we using any special effects?
  get useFX() {
    return this._useFX !== "off";
  }
  // call when the scene is ready
  ready(weatherData) {
    this._sceneReady = true;
    if (ModuleSettings.get("FXByScene" /* FXByScene */)) {
      this._fxActive = SceneSettings.get("swr-fxActive" /* fxActive */);
    } else {
      this._fxActive = ModuleSettings.get("fxActive" /* fxActive */);
    }
    if (weatherData && this._fxActive)
      this.activateFX(weatherData);
    else if (this._lastWeatherData && this._fxActive)
      this.activateFX(this._lastWeatherData);
  }
  async setFxActive(active) {
    if (!this._sceneReady) return;
    if (!this.firstRefresh && this._fxActive === active) return;
    this.firstRefresh = false;
    this._fxActive = active;
    if (ModuleSettings.get("FXByScene" /* FXByScene */)) {
      await SceneSettings.set("swr-fxActive" /* fxActive */, active);
    } else {
      await ModuleSettings.set("fxActive" /* fxActive */, active);
    }
    if (active) {
      if (this._lastWeatherData) await this.activateFX(this._lastWeatherData);
    } else {
      await this.deactivateFX();
    }
    weatherApplication.render();
  }
  get fxActive() {
    return this._fxActive;
  }
  // need to turn any old ones off separately first...
  async activateFX(weatherData) {
    this._lastWeatherData = weatherData;
    if (isClientGM()) {
      if (!this._sceneReady)
        return;
      if (!weatherData || !this._fxActive) return;
      await this.deactivateFX(this._useFX === "core");
      const effectOptions = weatherData.nightCity ? nightCityFX(weatherData.nightCity.condition) : weatherData.climate != null && weatherData.humidity != null && weatherData.hexFlowerCell != null ? weatherOptions[weatherData.climate][weatherData.humidity][weatherData.hexFlowerCell]?.fx : null;
      if (!effectOptions)
        return;
      switch (this._useFX) {
        case "core":
          await SceneSettings.currentScene?.update({ weather: effectOptions.core?.effect || "" });
          break;
        case "fxmaster":
          if (effectOptions.fxMaster) {
            const effects = effectOptions.fxMaster;
            for (let e = 0; e < effects.length; e++) {
              const name = `ncw-${effects[e].type}-${foundry.utils.randomID()}`;
              if (effects[e].style === 1 /* Particle */) {
                const options = structuredClone(effects[e].options);
                if (options.direction && typeof options.direction === "object") {
                  options.direction = Math.floor(Math.random() * (options.direction.end - options.direction.start)) + options.direction.start;
                }
                log(false, "Adding fxmaster: " + name);
                Hooks.call("fxmaster.switchParticleEffect", {
                  name,
                  belowTokens: true,
                  type: effects[e].type,
                  options
                });
                this.addFXMParticleEffect(name);
              } else if (effects[e].style === 0 /* Filter */) {
                log(false, "Adding fxmaster: " + name);
                await FXMASTER.filters.addFilter(name, effects[e].type, { ...effects[e].options, belowTokens: true });
                await this.addFXMFilterEffect(name);
              }
            }
          }
          break;
        default:
          break;
      }
      if (ModuleSettings.get("playSound" /* playSound */)) {
        await playSound(effectOptions.sound || "None" /* None */);
      }
    }
  }
  // if skipCore is true, won't turn off the core weather; this is for when we're doing a deactivate that's 
  //    about to be followed by an activate.  Every scene update triggers a redraw so that creates an 
  //    infinite loop
  async deactivateFX(skipCore = false) {
    if (isClientGM()) {
      if (!skipCore && this._useFX === "core")
        await SceneSettings.currentScene?.update({ weather: "" });
      if (game.modules.get("fxmaster")?.active) {
        const filteredEffects = SceneSettings.currentScene?.getFlag("fxmaster", "effects") ?? {};
        for (let key in filteredEffects) {
          if (this._activeFXMParticleEffects.includes(key)) {
            Hooks.call("fxmaster.switchParticleEffect", { name: key });
          }
        }
      }
      await this.clearFXMParticleEffects();
      for (let i = 0; i < this._activeFXMFilterEffects.length; i++) {
        const effectName = this._activeFXMFilterEffects[i];
        await FXMASTER.filters.removeFilter(effectName);
      }
      await this.clearFXMFilterEffects();
      await stopSounds();
    }
  }
  async addFXMParticleEffect(name) {
    this._activeFXMParticleEffects.push(name);
    await ModuleSettings.set("activeFXMParticleEffects" /* activeFXMParticleEffects */, this._activeFXMParticleEffects);
  }
  async addFXMFilterEffect(name) {
    this._activeFXMFilterEffects.push(name);
    await ModuleSettings.set("activeFXMFilterEffects" /* activeFXMFilterEffects */, this._activeFXMFilterEffects);
  }
  async clearFXMParticleEffects() {
    this._activeFXMParticleEffects = [];
    await ModuleSettings.set("activeFXMParticleEffects" /* activeFXMParticleEffects */, this._activeFXMParticleEffects);
  }
  async clearFXMFilterEffects() {
    this._activeFXMFilterEffects = [];
    await ModuleSettings.set("activeFXMFilterEffects" /* activeFXMFilterEffects */, this._activeFXMFilterEffects);
  }
};

// src/applications/WeatherApplication.ts
init_nightCityRules();
var weatherApplication;
function updateWeatherApplication(weatherApp) {
  weatherApplication = weatherApp;
}
var SC_CLASS_FOR_TAB_EXTENDED = "fsc-c";
var SC_CLASS_FOR_TAB_CLOSED = "fsc-d";
var SC_CLASS_FOR_TAB_WRAPPER = "fsc-of";
var SC_ID_FOR_WINDOW_WRAPPER = "fsc-if";
var SC_NOTE_WEATHER_FLAG_NAME = "dailyWeather";
var WeatherApplication = class extends Application {
  _currentWeather;
  _displayOptions;
  _calendarPresent = false;
  // is simple calendar present?
  _manualPause = false;
  _attachedMode = false;
  _attachModeHidden = true;
  // like _currentlyHidden but have to track separately because that's for managing ready state not popup state
  _simpleCalendarInstalled = false;
  _currentClimate;
  _currentHumidity;
  _currentBiome;
  _currentSeason;
  _currentSeasonSync;
  _windowID = "swr-container";
  _windowDragHandler = new WindowDrag();
  _windowPosition;
  _currentlyHidden = false;
  // for toggling... we DO NOT save this state
  constructor() {
    super();
    log(false, "WeatherApplication construction");
    this._displayOptions = ModuleSettings.get("displayOptions" /* displayOptions */) || { dateBox: false, weatherBox: true, biomeBar: true, seasonBar: true };
    this._attachedMode = ModuleSettings.get("attachToCalendar" /* attachToCalendar */) || false;
    this._attachModeHidden = true;
    this._simpleCalendarInstalled = false;
    this._manualPause = ModuleSettings.get("manualPause" /* manualPause */ || false);
    this._currentlyHidden = true;
    this._windowPosition = ModuleSettings.get("windowPosition" /* windowPosition */) || { left: 100, bottom: 300 };
    void this.setWeather();
  }
  // draw the window
  render(force) {
    this.checkSeasonSync();
    super.render(force);
  }
  attachToCalendar() {
    this._attachedMode = true;
  }
  get attachedMode() {
    return this._attachedMode;
  }
  // tell application that SC is present (used for notes)
  simpleCalendarInstalled() {
    this._simpleCalendarInstalled = true;
  }
  // window options; called by parent class
  static get defaultOptions() {
    const options = super.defaultOptions;
    options.template = `modules/${module_default.id}/templates/weather-dialog.hbs`;
    options.popOut = false;
    options.resizable = false;
    return options;
  }
  /**
   * This function provides the data that the template can use.
   * 
   * @returns A promise that resolves to the data the template can use.
   */
  async getData() {
    const data = {
      ...await super.getData(),
      isGM: isClientGM(),
      displayDate: this._currentWeather?.date?.display ? this._currentWeather.date.display.date : "",
      formattedDate: this._currentWeather?.date ? this._currentWeather.date.day + "/" + this._currentWeather.date.month + "/" + this._currentWeather.date.year : "",
      formattedTime: this._currentWeather?.date?.display ? this._currentWeather.date.display.time : "",
      weekday: this._currentWeather?.date ? this._currentWeather.date.weekdays[this._currentWeather.date.dayOfTheWeek] : "",
      currentTemperature: this._currentWeather?.nightCity ? `${this._currentWeather.nightCity.celsius}\xB0C` : this._currentWeather ? this._currentWeather.getTemperature(ModuleSettings.get("useCelsius" /* useCelsius */)) : "",
      currentDescription: this._currentWeather ? this._currentWeather.getDescription() : "",
      activeNightCityEvents: this.getActiveNightCityEvents(),
      currentSeasonClass: this.currentSeasonClass(),
      biomeSelections,
      seasonSelections,
      humiditySelections,
      climateSelections,
      manualSelections: getManualOptionsBySeason(this._currentSeason, this._currentClimate, this._currentHumidity),
      selectedManualOption: this.getSelectedManualOption() || getManualOptionsBySeason(this._currentSeason, this._currentClimate, this._currentHumidity)[0],
      displayOptions: this._displayOptions,
      hideCalendar: this._attachedMode || !this._calendarPresent || !this._displayOptions.dateBox,
      hideCalendarToggle: this._attachedMode || !this._calendarPresent,
      hideWeather: !this._attachedMode && this._calendarPresent && !this._displayOptions.weatherBox,
      // can only hide weather if calendar present and setting is off
      hideFXToggle: !weatherEffects.useFX,
      manualPause: this._manualPause,
      fxActive: weatherEffects.fxActive,
      useCelsius: ModuleSettings.get("useCelsius" /* useCelsius */),
      attachedMode: this._attachedMode,
      showAttached: this._attachedMode && !this._attachModeHidden,
      SCContainerClasses: !this._attachedMode ? "" : `${SC_CLASS_FOR_TAB_WRAPPER} sc-right ${SC_CLASS_FOR_TAB_EXTENDED}`,
      windowPosition: this._attachedMode ? { bottom: 0, left: 0 } : this._windowPosition,
      containerPosition: this._attachedMode ? "relative" : "fixed",
      // For attached mode, we only hide if _attachModeHidden is true
      // For non-attached mode, we hide if _currentlyHidden is true or if the user is not a GM and dialogDisplay is false
      hideDialog: this._attachedMode && this._attachModeHidden || !this._attachedMode && (this._currentlyHidden || !(isClientGM() || ModuleSettings.get("dialogDisplay" /* dialogDisplay */))),
      showForecast: false,
      forecasts: []
    };
    return data;
  }
  /**
   * Updates the position of the weather application window and saves the new position.  Triggers a re-render of the window.
   * We can't use Foundry's setPosition() because it doesn't work for fixed size, non pop-out windows
   * @param newPosition - The new position of the window.
   */
  updateWindowPosition(newPosition) {
    this._windowPosition = newPosition;
    ModuleSettings.set("windowPosition" /* windowPosition */, this._windowPosition);
    this.render();
  }
  /**
   * Toggle the visibility of the weather application window.
   */
  toggleWindow() {
    this._currentlyHidden = !this._currentlyHidden;
    this.render();
  }
  /**
   * Toggle the visibility of the weather application when it's in attached mode.
   */
  toggleAttachModeHidden() {
    this._attachModeHidden = !this._attachModeHidden;
    this.render();
  }
  /**
   * Show the weather application window. Make it visible and render it.
   */
  showWindow() {
    this._currentlyHidden = false;
    this.render(true);
  }
  /**
   * Attaches event listeners to the HTML elements in the weather application window.
   * This function is called after the window is rendered, and it sets up handlers 
   * for various user interactions such as dropdown changes, button clicks, and 
   * manual input. It also observes changes in the Simple Calendar's attached mode 
   * to manage the visibility of the weather panel. 
   * 
   * Note that saved weather has been reloaded by the time this is called when we're initializing.
   *  
   * This is called on every render!  One-time functionality should be put in ????? 
   * 
   * @param html - The jQuery-wrapped HTML container for the weather application.
   */
  activateListeners(html) {
    if (isClientGM()) {
      html.find("#swr-climate-selection").val(this._currentClimate);
      html.find("#swr-humidity-selection").val(this._currentHumidity);
      if (this._currentSeasonSync) {
        html.find("#swr-season-selection").val("sync");
      } else {
        html.find("#swr-season-selection").val(this._currentSeason);
      }
      html.find("#swr-biome-selection").val(this._currentBiome);
      html.find("#swr-weather-refresh").on("click", this.onWeatherRegenerateClick);
      html.find("#swr-chat-repost").on("click", this.onChatRepost);
      html.find("#swr-biome-selection").on("change", this.onBiomeSelectChange);
      html.find("#swr-climate-selection").on("change", this.onClimateSelectChange);
      html.find("#swr-humidity-selection").on("change", this.onHumiditySelectChange);
      html.find("#swr-season-selection").on("change", this.onSeasonSelectChange);
      html.find("#swr-manual-pause").on("change", this.onManualPauseChange);
      html.find("#swr-season-bar-toggle").on("mousedown", this.onToggleSeasonBar);
      html.find("#swr-biome-bar-toggle").on("mousedown", this.onToggleBiomeBar);
      html.find("#swr-manual-bar-toggle").on("mousedown", this.onToggleManualBar);
      html.find("#swr-fx-toggle").on("mousedown", this.onToggleFX);
      html.find("#swr-manual-temperature").on("keydown", (e) => {
        e.stopPropagation();
      });
      html.find("#swr-manual-temperature").on("keyup", (e) => {
        e.stopPropagation();
      });
      html.find("#swr-manual-submit").on("click", this.onSubmitWeatherClick);
      const tempElement = html.find("#swr-manual-temperature");
      if (tempElement && !tempElement.val()) {
      }
      if (this._attachedMode) {
        const observer = new MutationObserver((mutations) => {
          mutations.forEach((mutation) => {
            if (mutation.attributeName === "class" && $(mutation.target).hasClass(SC_CLASS_FOR_TAB_EXTENDED) && $(mutation.target).hasClass(SC_CLASS_FOR_TAB_WRAPPER) && mutation.target.id != "swr-fsc-container") {
              this._attachModeHidden = true;
              $("#swr-fsc-container").remove();
            }
          });
        });
        const element = $(`#${SC_ID_FOR_WINDOW_WRAPPER} .window-content`).find(`.${SC_CLASS_FOR_TAB_WRAPPER}`).last().parent();
        if (element && element.length > 0) {
          const target = element.get(0);
          observer.observe(target, { attributes: true, childList: true, subtree: true });
        }
      }
    }
    html.find("#swr-calendar-move-handle").on("mousedown", this.onMoveHandleMouseDown);
    html.find("#swr-weather-move-handle").on("mousedown", this.onMoveHandleMouseDown);
    html.find("#swr-weather-box-toggle").on("click", this.onWeatherToggleClick);
    html.find("#swr-date-box-toggle").on("click", this.onDateToggleClick);
    html.find("#swr-close-button").on("click", this.onCloseClick);
    super.activateListeners(html);
  }
  // event handlers - note arrow functions because otherwise 'this' doesn't work
  onWeatherToggleClick = (event) => {
    event.preventDefault();
    this.updateDisplayOptions({ weatherBox: !this._displayOptions.weatherBox });
  };
  onDateToggleClick = (event) => {
    event.preventDefault();
    if (this._displayOptions.dateBox)
      this._windowPosition.left += document.getElementById("swr-calendar-box")?.offsetWidth || 0;
    else {
      const box = document.getElementById("swr-calendar-box");
      if (box) {
        box.style.visibility = "hidden";
        box.style.display = "block";
        const width = box.offsetWidth;
        this._windowPosition.left -= width || 0;
      }
    }
    this.updateDisplayOptions({ dateBox: !this._displayOptions.dateBox });
  };
  onCloseClick = (event) => {
    event.preventDefault();
    this.toggleWindow();
  };
  /**
   * Update the position of the window and store it in settings.
   * 
   * @param position - The new position of the window
   */
  setWindowPosition(position) {
    this._windowPosition = position;
    ModuleSettings.set("windowPosition" /* windowPosition */, position);
    this.render();
  }
  onMoveHandleMouseDown = (event) => {
    if (event.button !== 0)
      return;
    const element = document.getElementById(this._windowID);
    if (element) {
      this._windowDragHandler.start(element, (position) => {
        this.setWindowPosition(position);
      });
    }
  };
  /**
   * Called when the season selection changes to see if we should sync the season with Simple Calendar.
   * If we were previously syncing and Simple Calendar is no longer present, will turn off sync.
   * @param force - if true, will recalculate the season sync even if it's already been set
   */
  checkSeasonSync(force) {
    if (!this._calendarPresent && this._currentSeasonSync) {
      this._currentSeasonSync = false;
    }
  }
  // 
  /**
   * If GM, loads the module setting values if they don't exist.
   * Also calls ready on the weather effects so that it can activate any FX.
   * 
   * Called after module is loaded with no simple calendar or after simple calendar is loaded. This is 
   * needed so that we can properly handle calendar box and sync.
   */
  ready() {
    if (isClientGM()) {
      if (this._currentClimate == void 0)
        this._currentClimate = ModuleSettings.get("climate" /* climate */);
      if (this._currentHumidity == void 0)
        this._currentHumidity = ModuleSettings.get("humidity" /* humidity */);
      if (this._currentSeason == void 0)
        this._currentSeason = ModuleSettings.get("season" /* season */);
      if (this._currentSeasonSync == void 0)
        this._currentSeasonSync = ModuleSettings.get("seasonSync" /* seasonSync */);
      if (this._currentBiome == void 0)
        this._currentBiome = ModuleSettings.get("biome" /* biome */);
    }
    weatherEffects.ready(this._currentWeather);
    this._currentlyHidden = false;
    this.render(true);
  }
  /**
   * Outputs to the console a bunch of information that might be useful for debugging. 
   * @returns {Promise<void>}
   */
  async debugOutput() {
    let output = `
simple-weather DEBUG OUTPUT
_______________________________________
isGM: ${isClientGM()}
// displayOptions: ${JSON.stringify(this._displayOptions, null, 2)}
dialogDisplay: ${ModuleSettings.get("dialogDisplay" /* dialogDisplay */)}
calendarPresent: ${this._calendarPresent}
manualPause: ${this._manualPause}
currentClimate: ${this._currentClimate}
currentHumidity: ${this._currentHumidity}
currentBiome: ${this._currentBiome}
currentSeason: ${this._currentSeason}
currentSeasonSync: ${this._currentSeasonSync}
SW version: ${game.modules.get("simple-weather")?.version},
SC version: ${game.modules.get("foundryvtt-simple-calendar")?.version},
FXMaster version: ${game.modules.get("fxmaster")?.version},
ModuleSettings.dialogDisplay: ${ModuleSettings.get("dialogDisplay" /* dialogDisplay */)}
ModuleSettings.outputWeatherToChat: ${ModuleSettings.get("outputWeatherChat" /* outputWeatherToChat */)}
ModuleSettings.publicChat: ${ModuleSettings.get("publicChat" /* publicChat */)}
ModuleSettings.useFX: ${ModuleSettings.get("useFX" /* useFX */)}
ModuleSettings.FXByScene: ${ModuleSettings.get("FXByScene" /* FXByScene */)}
ModuleSettings.attachToCalendar: ${ModuleSettings.get("attachToCalendar" /* attachToCalendar */)}
ModuleSettings.storeInSCNotes: ${ModuleSettings.get("storeInSCNotes" /* storeInSCNotes */)}
ModuleSettings.fxActive: ${ModuleSettings.get("fxActive" /* fxActive */)}
ModuleSettings.lastWeatherData: ${ModuleSettings.get("lastWeatherData" /* lastWeatherData */)}
getData: ${JSON.stringify(await this.getData(), null, 2)}
_______________________________________
    `;
    console.log(output);
  }
  /**
   * Updates the display options of the weather application by merging the provided
   * partial options with the existing display options. The updated display options
   * are then saved to the module settings and the application is re-rendered.
   *
   * @param options - Partial display options to be merged with the current options.
   */
  updateDisplayOptions(options) {
    this._displayOptions = {
      ...this._displayOptions,
      ...options
    };
    ModuleSettings.set("displayOptions" /* displayOptions */, this._displayOptions);
    this.render();
  }
  /**
   * Updates the current date/time showing in the weather dialog.  Generates new weather if the date has changed.
   * 
   * @param currentDate the SimpleCalendar.DateData object that contains the current date
   */
  /** The DLC allows ongoing strange events alongside independently rolled daily conditions. */
  getActiveNightCityEvents() {
    const date = this._currentWeather?.date;
    if (!date) return [];
    const api = globalThis.SimpleCalendar?.api;
    if (!api?.dateToTimestamp) return [];
    const startOfDay = (d) => api.dateToTimestamp({ year: d.year, month: d.month, day: d.day, hour: 0, minute: 0, seconds: 0 });
    const now = startOfDay(date);
    const records = game.settings.get(module_default.id, "nightCityRecords");
    return Object.values(records).flatMap((record) => {
      if (!record?.strange) return [];
      const d = record.date || (() => {
        const [year, month, day] = record.key.split(":").map(Number);
        return { year, month, day };
      })();
      const begin = startOfDay(d);
      const duration = record.strange.amount * (record.strange.unit === "days" ? 86400 : record.strange.unit === "hours" ? 3600 : 60);
      if (now < begin || now >= begin + duration) return [];
      return [`${record.condition} (started ${d.year}/${d.month + 1}/${d.day + 1}; ${record.strange.amount} ${record.strange.unit})`];
    });
  }
  _syncBusy = false;
  _pendingDate = null;
  async updateDateTime(currentDate) {
    if (!currentDate) return;
    if (this._syncBusy) {
      this._pendingDate = currentDate;
      return;
    }
    this._syncBusy = true;
    try {
      const key = `${currentDate.year}:${currentDate.month}:${currentDate.day}`;
      const records = game.settings.get(module_default.id, "nightCityRecords") || {};
      const saved = records[key];
      if (game.settings.get(module_default.id, "nightCityFreeze")) {
        await this.render();
        return;
      }
      if (saved) {
        const restored = new WeatherData(currentDate, this.getSeason(), null, null, null, saved.fahrenheit);
        restored.nightCity = saved;
        if (this._currentWeather?.nightCity?.key !== key || this._currentWeather.nightCity.condition !== saved.condition) {
          this._currentWeather = restored;
          await this.activateWeather(restored);
        }
      } else if (isClientGM() && !this._manualPause && !game.settings.get(module_default.id, "nightCityFreeze")) {
        await this.generateWeather(currentDate);
      }
      await this.render();
    } finally {
      this._syncBusy = false;
      const pending = this._pendingDate;
      this._pendingDate = null;
      if (pending) await this.updateDateTime(pending);
    }
  }
  /**
   * Sets the current weather. If the GM has saved weather data, this will load it.
   * If not, and the client is a GM, it will generate new weather. If not a GM, it
   * will not generate new weather.
   * 
   * Called from outside, to load the last weather from the settings.  Also called by player 
   * clients when GM updates the settings.
  */
  async setWeather() {
    const weatherData = ModuleSettings.get("lastWeatherData" /* lastWeatherData */);
    if (weatherData) {
      log(false, "Using saved weather data");
      log(false, JSON.stringify(weatherData));
      this._currentWeather = weatherData;
      weatherEffects.activateFX(weatherData);
    } else if (isClientGM()) {
      log(false, "No saved weather data - Generating weather");
      await this.generateWeather(null);
    } else {
      log(false, "Non-GM loaded blank weather");
      log(false, JSON.stringify(game.user));
    }
    await this.render();
  }
  /**
   * Generates new weather based on the current settings and either the given date or today's date.
   * If the module is paused, it does nothing except update the date.  Otherwise, it generates
   * new weather based on the current settings and then activates that weather.
   * @param currentDate the date for which to generate weather, or null to use today's date
   */
  async generateWeather(currentDate) {
    if (this._manualPause) {
      this._currentWeather.date = currentDate;
    } else {
      const season = this.getSeason();
      this._currentWeather = await GenerateWeather.generateWeather(
        this._currentClimate ?? 1 /* Temperate */,
        this._currentHumidity ?? 1 /* Modest */,
        season ?? 0 /* Spring */,
        currentDate || globalThis.SimpleCalendar?.api?.currentDateTime?.() || null,
        this._currentWeather || null
      );
      const generated = this._currentWeather.nightCity;
      if (generated) {
        const records = foundry.utils.deepClone(game.settings.get(module_default.id, "nightCityRecords"));
        const first = !records[generated.key];
        records[generated.key] = generated;
        await game.settings.set(module_default.id, "nightCityRecords", records);
        if (first) await ChatMessage.create({ content: `<b>Night City Weather</b><br>${generated.condition} \xB7 ${generated.celsius}\xB0C` });
      }
      await this.activateWeather(this._currentWeather);
    }
  }
  /**
   * Generates weather for a specific manual weather option, temperature, and date.  Will prompt 
   * to overwrite forecasts but only if it's a "natural" "weather
   * 
   * @param currentDate The current date to use, or null if none.
   * @param temperature The temperature to use.
   * @param weatherIndex The index into the set of manual options.
   */
  /** Seasonal RAW manual selection; preserves the original application's rendering and FX path. */
  async setNightCityManualWeather() {
    const date = globalThis.SimpleCalendar?.api?.currentDateTime?.() || this._currentWeather?.date;
    if (!date) {
      ui.notifications.warn("Simple Calendar date unavailable");
      return;
    }
    const table = SEASONS[seasonForMonth(date.month)];
    const optionHTML = (items) => items.map((text, index) => `<option value="${index}">${index + 1}. ${text}</option>`).join("");
    const temperatures = table.temperature.map((t) => `${t[0]} \xB7 ${t[1]}\xB0C`);
    const conditions = table.condition;
    const content = `<form><div class="form-group"><label>Temperature</label><select name="ncw-temp">${optionHTML(temperatures)}</select></div>
      <div class="form-group"><label>Current Conditions</label><select name="ncw-condition">${optionHTML(conditions)}</select></div>
      <div class="form-group"><label>Strange Weather</label><select name="ncw-strange" disabled>${optionHTML([...STRANGE])}</select></div>
      <div class="form-group"><label>Duration roll</label><select name="ncw-duration" disabled>${optionHTML(["1", "2", "3", "4", "5", "6"])}</select></div></form>`;
    const hook = Hooks.on("renderDialog", (_dialog, html) => {
      const select = html.find("[name=ncw-condition]");
      if (!select.length) return;
      const toggle = () => html.find("[name=ncw-strange],[name=ncw-duration]").prop("disabled", Number(select.val()) !== 5);
      select.on("change", toggle);
      toggle();
      Hooks.off("renderDialog", hook);
    });
    let choice;
    try {
      choice = await Dialog.prompt({ title: "Night City Weather: Set Manually", content, callback: (html) => ({
        temperatureRoll: Number(html.find("[name=ncw-temp]").val()) + 1,
        conditionRoll: Number(html.find("[name=ncw-condition]").val()) + 1,
        strangeRoll: Number(html.find("[name=ncw-strange]").val()) + 1,
        durationRoll: Number(html.find("[name=ncw-duration]").val()) + 1
      }) });
    } finally {
      Hooks.off("renderDialog", hook);
    }
    if (!choice) return;
    const rolls = [choice.temperatureRoll, choice.conditionRoll, choice.strangeRoll, choice.durationRoll];
    let i = 0;
    const { generateNightCityWeather: generateNightCityWeather2 } = await Promise.resolve().then(() => (init_nightCityRules(), nightCityRules_exports));
    const result = generateNightCityWeather2({ year: date.year, month: date.month, day: date.day }, () => {
      const index = i++;
      const sides = index === 2 ? 10 : 6;
      return ((rolls[index] || 1) - 0.5) / sides;
    });
    const weather = new WeatherData(date, this.getSeason(), null, null, null, result.fahrenheit);
    weather.nightCity = result;
    this._currentWeather = weather;
    const records = foundry.utils.deepClone(game.settings.get(module_default.id, "nightCityRecords"));
    records[result.key] = result;
    await game.settings.set(module_default.id, "nightCityRecords", records);
    await this.activateWeather(weather);
    await this.render();
  }
  /**
   * Generates weather for a specific climate, humidity, and hex flower cell.
   * 
   * @param climate The climate to use.
   * @param humidity The humidity to use.
   * @param hexFlowerCell The hex flower cell to use.
   * 
   * @remarks
   * This function is used by the weather generation options in the configuration window
   * to generate weather for a specific climate, humidity, and hex flower cell.
   * 
   * @internal
   */
  setSpecificWeather(climate, humidity, hexFlowerCell) {
    const season = this.getSeason();
    log(false, "Running weather for " + weatherDescriptions[climate][humidity][hexFlowerCell]);
    const result = GenerateWeather.createSpecificWeather(this._currentWeather?.date || null, climate, humidity, hexFlowerCell);
    if (result) {
      this._currentWeather = result;
      this.activateWeather(this._currentWeather);
      this.render();
    }
  }
  /**
   * Marks the calendar as present and triggers a re-render of the application.
   */
  activateCalendar() {
    this._calendarPresent = true;
    this.render();
  }
  /**
   * Activates the given weather data; saves to settings, output to chat, display FX, and save to calendar notes if enabled.
   * @param weatherData the WeatherData to activate
   */
  async activateWeather(weatherData) {
    if (isClientGM()) {
      if (ModuleSettings.get("outputWeatherChat" /* outputWeatherToChat */)) {
        GenerateWeather.outputWeatherToChat(weatherData);
      }
      await weatherEffects.activateFX(weatherData);
      if (ModuleSettings.get("storeInSCNotes" /* storeInSCNotes */)) {
        await this.saveWeatherToCalendarNote(weatherData);
      }
      await ModuleSettings.set("lastWeatherData" /* lastWeatherData */, this._currentWeather);
    }
  }
  // save the weather to a calendar note
  async saveWeatherToCalendarNote(weatherData) {
    const noteTitle = "Simple Weather - Daily Weather";
    if (!this._simpleCalendarInstalled || !weatherData?.date) {
      return;
    }
    const notes = SimpleCalendar.api.getNotesForDay(weatherData.date.year, weatherData.date.month, weatherData.date.day);
    for (let i = 0; i < notes.length; i++) {
      if (notes[i]) {
        const note = notes[i];
        const flagData = note.getFlag(module_default.id, SC_NOTE_WEATHER_FLAG_NAME);
        if (flagData) {
          await SimpleCalendar.api.removeNote(notes[i].id);
        }
      }
    }
    const noteContent = `Todays weather: ${weatherData.getTemperature(ModuleSettings.get("useCelsius" /* useCelsius */))} -  ${weatherData.getDescription()}`;
    const theDate = { year: weatherData.date.year, month: weatherData.date.month, day: weatherData.date.day };
    const newNote = await SimpleCalendar.api.addNote(noteTitle, noteContent, theDate, theDate, true);
    await newNote?.setFlag(module_default.id, SC_NOTE_WEATHER_FLAG_NAME, weatherData);
  }
  // has the date part changed
  hasDateChanged(currentDate) {
    const previous = this._currentWeather?.date;
    if (!previous && currentDate || previous && !currentDate)
      return true;
    if (!previous && !currentDate)
      return false;
    if (this.isDateTimeValid(currentDate)) {
      if (currentDate.day !== previous.day || currentDate.month !== previous.month || currentDate.year !== previous.year) {
        return true;
      }
    }
    return false;
  }
  isDateTimeValid(date) {
    if (this.isDefined(date.second) && this.isDefined(date.minute) && this.isDefined(date.day) && this.isDefined(date.month) && this.isDefined(date.year)) {
      return true;
    }
    return false;
  }
  isDefined(value) {
    return value !== void 0 && value !== null;
  }
  // access the current selections
  getSeason() {
    if (this._currentSeasonSync) {
      return this._currentWeather.simpleCalendarSeason;
    } else {
      return this._currentSeason;
    }
  }
  onWeatherRegenerateClick = (event) => {
    event.preventDefault();
    void this.regenerateWeather();
  };
  // just output the current weather to the chat again
  onChatRepost = (event) => {
    event.preventDefault();
    if (isClientGM()) {
      GenerateWeather.outputWeatherToChat(this._currentWeather);
    }
  };
  async regenerateWeather() {
    if (isClientGM()) {
      await this.generateWeather(this._currentWeather?.date || null);
      ModuleSettings.set("lastWeatherData" /* lastWeatherData */, this._currentWeather);
      await this.render();
    }
  }
  onSeasonSelectChange = (event) => {
    const target = event.originalEvent?.target;
    if (target.value === "sync") {
      this._currentSeasonSync = true;
      this._currentSeason = Number(this._currentWeather.simpleCalendarSeason);
    } else {
      this._currentSeasonSync = false;
      this._currentSeason = Number(target.value);
    }
    ModuleSettings.set("seasonSync" /* seasonSync */, this._currentSeasonSync);
    ModuleSettings.set("season" /* season */, this._currentSeason);
    this.render(false);
  };
  onClimateSelectChange = (event) => {
    const target = event.originalEvent?.target;
    this._currentClimate = Number(target.value);
    ModuleSettings.set("climate" /* climate */, this._currentClimate);
    jQuery(document).find("#swr-biome-selection").val("");
    this._currentBiome = "";
    ModuleSettings.set("biome" /* biome */, "");
    this.render(false);
  };
  onHumiditySelectChange = (event) => {
    const target = event.originalEvent?.target;
    this._currentHumidity = Number(target.value);
    ModuleSettings.set("humidity" /* humidity */, this._currentHumidity);
    jQuery(document).find("#swr-biome-selection").val("");
    this._currentBiome = "";
    ModuleSettings.set("biome" /* biome */, "");
    this.render(false);
  };
  onBiomeSelectChange = (event) => {
    const target = event.originalEvent?.target;
    if (!target.value)
      return;
    const biomeMapping = biomeMappings[target.value];
    if (biomeMapping) {
      this._currentBiome = target.value;
      ModuleSettings.set("biome" /* biome */, this._currentBiome);
      const climate = document.getElementById("swr-climate-selection");
      if (climate) {
        climate.value = String(biomeMapping.climate);
        this._currentClimate = biomeMapping.climate;
        ModuleSettings.set("climate" /* climate */, biomeMapping.climate);
      }
      const humidity = document.getElementById("swr-humidity-selection");
      if (humidity) {
        humidity.value = String(biomeMapping.humidity);
        this._currentHumidity = biomeMapping.humidity;
        ModuleSettings.set("humidity" /* humidity */, biomeMapping.humidity);
      }
    }
    this.render(false);
  };
  onManualPauseChange = (event) => {
    this.manualPauseToggle();
  };
  manualPauseToggle() {
    if (isClientGM()) {
      this._manualPause = !this._manualPause;
      ModuleSettings.set("manualPause" /* manualPause */, this._manualPause);
      if (this._manualPause) {
        this.updateDisplayOptions({
          ...this._displayOptions,
          biomeBar: false,
          seasonBar: false
        });
      }
      this.render();
    }
  }
  onToggleSeasonBar = () => {
    this._displayOptions.seasonBar = !this._displayOptions.seasonBar;
    this.updateDisplayOptions(this._displayOptions);
  };
  onToggleBiomeBar = () => {
    this._displayOptions.biomeBar = !this._displayOptions.biomeBar;
    this.updateDisplayOptions(this._displayOptions);
  };
  onToggleManualBar = () => {
    this._displayOptions.manualBar = !this._displayOptions.manualBar;
    this.updateDisplayOptions(this._displayOptions);
  };
  onToggleFX = async () => {
    await this.toggleFX();
  };
  async toggleFX() {
    if (isClientGM()) {
      await weatherEffects.setFxActive(!weatherEffects.fxActive);
      this.render();
    }
  }
  async setFXActive(value) {
    if (isClientGM()) {
      await weatherEffects.setFxActive(value);
      this.render();
    }
  }
  onManualTempInput = (event) => {
    event?.stopPropagation();
    const btn = document.getElementById("swr-manual-submit");
    btn.disabled = !this.isTempValid();
  };
  isTempValid() {
    const input = document.getElementById("swr-manual-temperature");
    const inputValue = input?.value;
    return /^-?[0-9]+$/.test(inputValue);
  }
  onSubmitWeatherClick = () => {
    void this.setNightCityManualWeather();
  };
  // returns the currently selected manual option in the dropdown (not necessarily what
  //   the current weather is)
  getSelectedManualOption = () => {
    const select = document.getElementById("swr-manual-weather-selection");
    if (!select)
      return null;
    const selectedValue = select.value;
    const season = this.getSeason();
    if (season === null || !selectedValue)
      return null;
    return getManualOptionsBySeason(season, this._currentClimate, this._currentHumidity)[selectedValue];
  };
  onManualWeatherChange = async () => {
    const option = this.getSelectedManualOption();
    if (option == null)
      return;
    const temp = document.getElementById("swr-manual-temperature");
    if (option.valid) {
      if (ModuleSettings.get("useCelsius" /* useCelsius */)) {
        temp.value = Math.round((option.temperature - 32) * 5 / 9).toString();
      } else {
        temp.value = option.temperature.toString();
      }
    } else {
      temp.value = "";
    }
    this.onManualTempInput();
    await this.render();
  };
  // get the class to apply to get the proper icon by season
  currentSeasonClass = function() {
    switch (this.getSeason()) {
      case 2 /* Fall */:
        return "fa-leaf fall";
      case 3 /* Winter */:
        return "fa-snowflake winter";
      case 0 /* Spring */:
        return "fa-seedling spring";
      case 1 /* Summer */:
        return "fa-sun summer";
    }
    return "";
  };
  // override this function to handle the compact case
  _injectHTML(html) {
    if (this._attachedMode) {
      if (!this._attachModeHidden) {
        const existingPanels = $(`#${SC_ID_FOR_WINDOW_WRAPPER} .window-content`).find(`.${SC_CLASS_FOR_TAB_WRAPPER}.${SC_CLASS_FOR_TAB_EXTENDED}`);
        existingPanels.addClass(SC_CLASS_FOR_TAB_CLOSED).removeClass(SC_CLASS_FOR_TAB_EXTENDED);
        if ($("#swr-fsc-container").length === 0) {
          const siblingPanels = $(`#${SC_ID_FOR_WINDOW_WRAPPER} .window-content`).find(`.${SC_CLASS_FOR_TAB_WRAPPER}.${SC_CLASS_FOR_TAB_CLOSED}`);
          siblingPanels.last().parent().append(html);
        } else {
          $("#swr-fsc-container").replaceWith(html);
        }
      } else {
        $("#swr-fsc-container").remove();
      }
    } else {
      super._injectHTML(html);
    }
  }
  // load the next few days of forecasts to display
  getForecasts() {
    return [];
  }
};

// src/settings/KeyBindings.ts
var KeyBindings = class {
  static register() {
    const keybindings = [
      {
        bindingId: "toggleMainApp" /* toggleMainApp */,
        name: "swr.keybindings.toggle",
        // localized by Foundry
        hint: "swr.keybindings.toggleHelp",
        // localized by Foundry
        onDown: weatherApplication.toggleWindow.bind(weatherApplication),
        editable: []
      },
      {
        bindingId: "regenerate" /* regenerate */,
        name: "swr.keybindings.regenerate",
        // localized by Foundry
        hint: "swr.keybindings.regenerateHelp",
        // localized by Foundry
        onDown: weatherApplication.regenerateWeather.bind(weatherApplication),
        editable: []
      },
      {
        bindingId: "manualPause" /* manualPause */,
        name: "swr.keybindings.manualPause",
        // localized by Foundry
        hint: "swr.keybindings.manualPauseHelp",
        // localized by Foundry
        onDown: weatherApplication.manualPauseToggle.bind(weatherApplication),
        editable: []
      },
      {
        bindingId: "pauseFX" /* pauseFX */,
        name: "swr.keybindings.pauseFX",
        // localized by Foundry
        hint: "swr.keybindings.pauseFXHelp",
        // localized by Foundry
        onDown: weatherApplication.toggleFX.bind(weatherApplication),
        editable: []
      }
    ];
    for (let i = 0; i < keybindings.length; i++) {
      const binding = keybindings[i];
      game.keybindings.register(module_default.id, binding.bindingId, {
        name: binding.name,
        hint: binding.hint,
        onDown: binding.onDown,
        editable: binding.editable,
        precedence: CONST.KEYBINDING_PRECEDENCE.NORMAL
      });
    }
  }
};

// src/main.ts
var simpleCalendarInstalled = false;
var SC_CLASS_FOR_COMPACT_BUTTON_WRAPPER = "fsc-pj";
var SC_MINIMUM_VERSION = "2.4.0";
var SC_PREFERRED_VERSION = "2.4.18";
Hooks.once("devModeReady", async (api) => {
  if (typeof api?.registerPackageDebugFlag === "function") api.registerPackageDebugFlag(module_default.id, "boolean");
});
Hooks.once("init", async () => {
  if (false) {
    console.info("Night City Weather: development build");
  }
  ModuleSettings.registerSettings();
  game.settings.register(module_default.id, "nightCityRecords", { scope: "world", config: false, type: Object, default: {} });
  game.settings.register(module_default.id, "records", { scope: "world", config: false, type: Object, default: {} });
  game.settings.register(module_default.id, "nightCityFreeze", { scope: "world", config: true, type: Boolean, default: false, name: "Freeze displayed Night City weather" });
  updateWeatherEffects(new WeatherEffects());
  updateWeatherApplication(new WeatherApplication());
  KeyBindings.register();
  const module = game.modules.get(module_default.id);
  if (module) {
    module.api = {
      runWeather: function(climate, humidity, hexFlowerCell) {
        if (!WeatherData.validateWeatherParameters(climate, humidity, hexFlowerCell))
          throw new Error("Invalid parameters in runWeather()");
        weatherApplication.setSpecificWeather(climate, humidity, hexFlowerCell);
      },
      debugOutput: function() {
        weatherApplication.debugOutput();
      }
    };
  }
});
Hooks.once("ready", async () => {
  checkDependencies();
  if (isClientGM()) {
    const old = game.settings.get(module_default.id, "records");
    const existing = game.settings.get(module_default.id, "nightCityRecords");
    if (old && Object.keys(old).length) {
      const merged = { ...old, ...existing };
      if (Object.keys(merged).length > Object.keys(existing).length)
        await game.settings.set(module_default.id, "nightCityRecords", merged);
    }
  }
  if (!simpleCalendarInstalled && weatherApplication) {
    await initSounds();
    weatherApplication.ready();
  }
});
Hooks.once("i18nInit", async () => {
  initializeLocalizedText();
  initializeLocalizedText2();
  if (weatherApplication)
    weatherApplication.render();
});
Hooks.on("updateSetting", async (setting) => {
  if (!isClientGM() && setting.key === module_default.id + "." + "lastWeatherData" /* lastWeatherData */)
    await weatherApplication.setWeather();
});
Hooks.on("canvasInit", async (canvas) => {
  SceneSettings.currentScene = canvas.scene;
  await weatherApplication.setFXActive(SceneSettings.get("swr-fxActive" /* fxActive */));
});
Hooks.on("getSceneControlButtons", async (controls) => {
  if (!weatherApplication || weatherApplication.attachedMode)
    return;
  if (isClientGM() || ModuleSettings.get("dialogDisplay" /* dialogDisplay */)) {
    const noteControls = controls.find((c) => {
      return c.name === "notes";
    });
    if (noteControls && noteControls.tools) {
      noteControls.tools.push({
        name: "simple-weather-night-city",
        title: "swr.labels.openButton",
        // localized by Foundry
        icon: "fas swr-icon",
        button: true,
        onClick: () => {
          if (weatherApplication)
            weatherApplication.showWindow();
        }
      });
    }
  }
});
Hooks.on("renderSceneConfig", async (app, element) => {
  if (!isClientGM())
    return;
  if (!ModuleSettings.get("FXByScene" /* FXByScene */))
    return;
  const currentSceneFX = SceneSettings.get("swr-fxActive" /* fxActive */, app.object);
  const injection = `
  <style> .swr-scene-config {
      border: 1px solid #999;
      border-radius: 8px;
      margin: 8px 0;
      padding: 0 15px 5px 15px;
  }</style>
  <fieldset class="swr-scene-config">
    <legend><span>Simple Weather</span></legend>
    <div class="form-group">
      <label>FX on</label>
      <input
        type="checkbox"
        id="swr-scene-fx-active"
        name="flags.simple-weather.swr-fxActive"
        ${currentSceneFX ? "checked" : ""}>
      <p class="notes">Should FX be used on this scene?</p>
    </div>
  </fieldset>`;
  const html = element[0];
  const formGroup = html.querySelector('select[name="weather"]')?.closest(".form-group");
  if (!formGroup)
    throw new Error("Format of SceneConfig sheet invalid");
  formGroup.insertAdjacentHTML("afterend", injection);
  const checkbox = html.querySelector("#swr-scene-fx-active");
  if (checkbox) {
    checkbox.addEventListener("change", async (event) => {
      await weatherEffects.setFxActive(checkbox.checked);
      weatherApplication.render();
    });
  }
  app.setPosition({ height: "auto" });
});
function checkDependencies() {
  const module = game.modules.get("foundryvtt-simple-calendar");
  const scVersion = module?.version;
  if (!module || !module?.active || !scVersion) {
    if (isClientGM()) {
      if (ModuleSettings.get("attachToCalendar" /* attachToCalendar */)) {
        ui.notifications?.warn(`Simple Weather is set to "Attached Mode" in settings but Simple Calendar is not installed.  This will keep it from displaying at all.  You should turn off that setting if this isn't intended.`);
      }
      if (ModuleSettings.get("useForecasts" /* useForecasts */)) {
        ui.notifications?.error("Simple Weather requires Simple Calendar to generate forecasts. Please install and enable Simple Calendar or disable forecasts in the settings.");
      }
      if (ModuleSettings.get("outputDateToChat" /* outputDateToChat */)) {
        ui.notifications?.error('Simple Weather cannot output dates to chat without Simple Calendar. Please install and enable Simple Calendar or disable "output date to chat" in the settings.');
      }
    }
    simpleCalendarInstalled = false;
    return;
  }
  const meetsMinimumVersion = scVersion === SC_MINIMUM_VERSION || VersionUtils.isMoreRecent(scVersion, SC_MINIMUM_VERSION);
  if (!meetsMinimumVersion) {
    simpleCalendarInstalled = false;
    if (isClientGM()) {
      ui.notifications?.error(`Simple Calendar found, but version prior to v${SC_MINIMUM_VERSION}. Make sure the latest version of Simple Calendar is installed.`);
      ui.notifications?.error("Version found: " + scVersion);
    }
  } else if (scVersion && scVersion !== SC_PREFERRED_VERSION) {
    simpleCalendarInstalled = true;
    if (isClientGM()) {
      ui.notifications?.error(`This version of Simple Weather only fully supports Simple Calendar v${SC_PREFERRED_VERSION}. "Attached mode" is unlikely to work properly.`);
      ui.notifications?.error("Version found: " + scVersion);
    }
  } else {
    simpleCalendarInstalled = true;
  }
}
Hooks.once(SimpleCalendar.Hooks.Init, async () => {
  if (simpleCalendarInstalled) {
    weatherApplication.simpleCalendarInstalled();
    if (ModuleSettings.get("dialogDisplay" /* dialogDisplay */) || isClientGM()) {
      weatherApplication.activateCalendar();
      weatherApplication.updateDateTime(SimpleCalendar.api.currentDateTime());
    }
    allowSeasonSync();
    await initSounds();
    weatherApplication.ready();
    Hooks.on("updateWorldTime", () => {
      weatherApplication.updateDateTime(SimpleCalendar.api.currentDateTime());
    });
    Hooks.on(SimpleCalendar.Hooks.DateTimeChange, () => {
      weatherApplication.updateDateTime(SimpleCalendar.api.currentDateTime());
    });
  }
  if (!weatherApplication || weatherApplication.attachedMode) {
    if (isClientGM() || ModuleSettings.get("dialogDisplay" /* dialogDisplay */)) {
      SimpleCalendar.api.addSidebarButton("Simple Weather", "fa-cloud-sun", "", false, () => weatherApplication.toggleAttachModeHidden());
    }
    Hooks.on("renderMainApp", (_application, html) => {
      const compactMode = html.find(`.${SC_CLASS_FOR_COMPACT_BUTTON_WRAPPER}`).length > 0;
      if (compactMode) {
        weatherApplication.render();
        if (html.find("#swr-fsc-compact-open").length === 0) {
          const newButton = `
          <div id="swr-fsc-compact-open" style="margin-left: 8px; cursor: pointer; ">
            <div data-tooltip="Simple Weather" style="color:var(--compact-header-control-grey);">    
              <span class="fa-solid fa-cloud-sun"></span>
            </div>
          </div>
          `;
          html.find(`.${SC_CLASS_FOR_COMPACT_BUTTON_WRAPPER}`).append(newButton);
          html.find("#swr-fsc-compact-open").on("click", () => {
            weatherApplication.toggleAttachModeHidden();
          });
        }
      } else {
        weatherApplication.render();
      }
    });
  }
});
export {
  simpleCalendarInstalled
};
