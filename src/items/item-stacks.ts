// Items with PERMANENT stacks the player earns over a game (Mejai's from kills, Heartsteel from
// procs...). The site can't know how many a player has, so each one gets a "Stacks" box in the item
// picker (Eric, Dec 2026). It starts at the item's default (0 for most; Eric: Rod of Ages and Yun Tal
// start at their maximum, since a player usually has them full), and the number is kept for that item (also in this browser,
// see src/ui/item-stacks-storage.ts), so it counts in every build that has the item, the optimizer's too.
//
// What a stack gives is plain stats, added up with the items' own stats in championStats before any
// item passive runs. So Rabadon's multiplies Mejai's AP, Riftmaker turns Heartsteel's HP into AP,
// and Yone's passive doubles Yun Tal's crit chance, like any item stat.
//
// Stacks that build up DURING the fight (Liandry's, Black Cleaver) are not here: they follow the
// rules in their own files.

// The user's stack numbers, by item name. An item that isn't listed has its default (defaultStacks).
export type ItemStacks = Partial<Record<string, number>>;

// The stats stacks can give (the names championStats uses).
export type StackedStats = {
  ap: number;
  health: number; // bonus health
  bonusAd: number;
  critChance: number; // 0.25 = 25%
  percentMoveSpeed: number; // 0.1 = 10%
  extraLevels: number; // levels added to the champion's level for their stats (Rod of Ages)
};

export type StackingItem = {
  name: string; // the exact item name, as in the item snapshot
  source: { url: string; patch: string };
  label: string; // what the box counts, shown next to it
  // The most the box allows (null = no limit). `ranged` = a ranged champion holds it.
  max: (ranged: boolean) => number | null;
  // The number before the user types one.
  defaultStacks: (ranged: boolean) => number;
  stats: (stacks: number, ranged: boolean) => Partial<StackedStats>;
};

// Rod of Ages, "Timeless": "gains 10 bonus health, 30 bonus mana, and 3 ability power every minute,
// up to 10 times ... Upon reaching maximum stacks, gain a level" (never past 18). The mana does
// nothing (mana isn't modelled). Starts full (Eric): it fills by itself over 10 minutes.
const rodOfAges = {
  source: { url: "https://wiki.leagueoflegends.com/en-us/Rod_of_Ages", patch: "26.23" },
  maxStacks: 10,
  healthPerStack: 10,
  apPerStack: 3,
  levelsAtMaxStacks: 1,
};

// Mejai's Soulstealer, "Glory": "For every stack, gain 5 ability power, up to 125 AP at maximum
// stacks. If you have at least 10 stacks, also gain 10% bonus movement speed." Up to 25 stacks.
const mejais = {
  source: { url: "https://wiki.leagueoflegends.com/en-us/Mejai%27s_Soulstealer", patch: "26.23" },
  maxStacks: 25,
  apPerStack: 5,
  moveSpeedStacks: 10,
  moveSpeed: 0.1,
};

// Heartsteel, "Colossal Consumption": each proc grants "permanent bonus health". How much depends on
// the champion's health at the time, so the box takes the health number from the in-game tooltip.
const heartsteel = {
  source: { url: "https://wiki.leagueoflegends.com/en-us/Heartsteel", patch: "26.23" },
};

// Hubris, "Eminence": a takedown "generates a permanent stack and grants you 15 (ranged 10)
// (+ 3 (ranged 2) per stack) bonus attack damage for 90 seconds". The AD only lasts 90 s after a
// takedown: Eric chose to count it as active whenever there's at least 1 stack ("you just got a
// takedown"), and not at all with 0.
const hubris = {
  source: { url: "https://wiki.leagueoflegends.com/en-us/Hubris", patch: "26.23" },
  baseAd: { melee: 15, ranged: 10 },
  adPerStack: { melee: 3, ranged: 2 },
};

// Yun Tal Wildarrows, "Practice Makes Lethal": "Basic attacks on-attack grant 0.4% (ranged 0.2%)
// critical strike chance permanently, stacking up to 63 (ranged 125) times (capped at 25%)."
const yunTal = {
  source: { url: "https://wiki.leagueoflegends.com/en-us/Yun_Tal_Wildarrows", patch: "26.23" },
  critPerStack: { melee: 0.004, ranged: 0.002 },
  maxStacks: { melee: 63, ranged: 125 },
  maxCrit: 0.25,
};

const byRange = <T>(value: { melee: T; ranged: T }, ranged: boolean): T => (ranged ? value.ranged : value.melee);

export const stackingItems: readonly StackingItem[] = [
  {
    name: "Rod of Ages",
    source: rodOfAges.source,
    label: "Timeless stacks",
    max: () => rodOfAges.maxStacks,
    defaultStacks: () => rodOfAges.maxStacks,
    stats: (stacks) => ({
      health: rodOfAges.healthPerStack * stacks,
      ap: rodOfAges.apPerStack * stacks,
      extraLevels: stacks >= rodOfAges.maxStacks ? rodOfAges.levelsAtMaxStacks : 0,
    }),
  },
  {
    name: "Mejai's Soulstealer",
    source: mejais.source,
    label: "Glory stacks",
    max: () => mejais.maxStacks,
    defaultStacks: () => 0,
    stats: (stacks) => ({
      ap: mejais.apPerStack * stacks,
      percentMoveSpeed: stacks >= mejais.moveSpeedStacks ? mejais.moveSpeed : 0,
    }),
  },
  {
    name: "Heartsteel",
    source: heartsteel.source,
    label: "Bonus health from stacks",
    max: () => null,
    defaultStacks: () => 0,
    stats: (health) => ({ health }),
  },
  {
    name: "Hubris",
    source: hubris.source,
    label: "Eminence stacks",
    max: () => null,
    defaultStacks: () => 0,
    stats: (stacks, ranged) => ({
      bonusAd: stacks > 0 ? byRange(hubris.baseAd, ranged) + byRange(hubris.adPerStack, ranged) * stacks : 0,
    }),
  },
  {
    name: "Yun Tal Wildarrows",
    source: yunTal.source,
    label: "Practice stacks",
    max: (ranged) => byRange(yunTal.maxStacks, ranged),
    defaultStacks: (ranged) => byRange(yunTal.maxStacks, ranged), // Eric: full by default
    stats: (stacks, ranged) => ({ critChance: Math.min(byRange(yunTal.critPerStack, ranged) * stacks, yunTal.maxCrit) }),
  },
];

export function stackingItem(name: string): StackingItem | undefined {
  return stackingItems.find((s) => s.name === name);
}

// A typed number made legal for the item: a whole number from 0 up to its maximum.
export function clampStacks(item: StackingItem, value: number, ranged: boolean): number {
  const max = item.max(ranged);
  const whole = Math.max(0, Math.round(Number.isFinite(value) ? value : 0));
  return max === null ? whole : Math.min(whole, max);
}

// The stacks an item has: the user's number, or its default. Kept up to the bigger of the melee and
// ranged maximums (state.ts), so it's cut to this champion's maximum here.
export function stacksFor(item: StackingItem, itemStacks: ItemStacks, ranged: boolean): number {
  return clampStacks(item, itemStacks[item.name] ?? item.defaultStacks(ranged), ranged);
}

// Everything the build's stacks add, all items together. Only items IN the build count.
export function stackedStats(itemNames: readonly string[], itemStacks: ItemStacks, ranged: boolean): StackedStats {
  const total: StackedStats = { ap: 0, health: 0, bonusAd: 0, critChance: 0, percentMoveSpeed: 0, extraLevels: 0 };
  for (const name of itemNames) {
    const item = stackingItem(name);
    if (!item) continue;
    const stacks = stacksFor(item, itemStacks, ranged);
    if (stacks <= 0) continue;
    const stats = item.stats(stacks, ranged);
    for (const key of Object.keys(stats) as (keyof StackedStats)[]) total[key] += stats[key] ?? 0;
  }
  return total;
}
