import { localize } from '@/utils/game';

/** Original Simple Weather season selector values (Spring=0 .. Winter=3); Night City maps them in nightCityRules.mjs. */
export enum Season {
  Spring,
  Summer,
  Fall,
  Winter
}

export type SelectOption = { value: string, text: string };

let seasonSelections: SelectOption[] = [];

// call to set everything up after the game has loaded
// v0.3.12: the upstream biome/climate/humidity selections were removed (Night City uses the DLC season tables)
export function initializeLocalizedText(): void {
  seasonSelections = [
    { value: String(Season.Spring), text: localize('options.season.spring') },
    { value: String(Season.Summer), text: localize('options.season.summer') },
    { value: String(Season.Fall), text: localize('options.season.fall') },
    { value: String(Season.Winter), text: localize('options.season.winter') },
  ];
}

// if we have a simple calendar, than activate the "sync" option in the drop down
const allowSeasonSync = function() {
  if (!seasonSelections.some((s) => s.value === 'sync'))
    seasonSelections.splice(0, 0, { value: 'sync', text: localize('options.season.sync') });
};

export {
  seasonSelections,
  allowSeasonSync,
};
