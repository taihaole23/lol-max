// Olaf's game numbers, read from the wiki on 2026-12-02 (patch 26.23). Drafted by scripts/new-champion.mjs.
// His abilities are plain data (src/simulation/ability-spec.ts): no ability code of his own.
// W (Tough It Out) only gives attack speed and a shield, R (Ragnarok) only resistances and AD.
// His passive (Berserker Rage) isn't modelled.
// Every group of numbers has a `source`: where it was read, and for which patch.
import type { AbilitySpec } from "../simulation/ability-spec.ts";

const WIKI_URL = "https://wiki.leagueoflegends.com/en-us/Olaf/LoL";
const Q_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Olaf/Undertow";
const E_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Olaf/Reckless_Swing";

export const olaf = {
  name: "Olaf",

  // Ranged champions stand at their attack range from the dummy (items with an aura check it).
  rangeType: {
    source: { url: WIKI_URL, patch: "26.23" },
    type: "melee" as const,
    attackRange: 125,
  },

  baseStats: {
    source: { url: WIKI_URL, patch: "26.23" },
    health: { base: 645, perLevel: 119 },
    armor: { base: 35, perLevel: 4.2 },
    magicResist: { base: 32, perLevel: 2.05 },
    attackDamage: { base: 68, perLevel: 4.7 },
    attackSpeed: { base: 0.72, bonusPerLevel: 0.027 },
    moveSpeed: 350,
  },

  adaptiveType: {
    source: { url: WIKI_URL, patch: "26.23" },
    whenTied: "ad" as "ad" | "ap",
  },

  abilities: {
    source: { url: WIKI_URL, patch: "26.23" },
    list: [
      { key: "q", name: "Undertow", maxRank: 5 },
      { key: "w", name: "Tough It Out", maxRank: 5 },
      { key: "e", name: "Reckless Swing", maxRank: 5 },
      { key: "r", name: "Ragnarok", maxRank: 3 },
    ],
  },

  // The order he levels his abilities (see ability-ranks.ts, recommendedRanks): R whenever possible,
  // then max Q, then E, then W.
  skillOrder: {
    start: ["q", "e", "w"],
    priority: ["r", "q", "e", "w"],
  },

  // Each damaging ability. Hits land at 0 s: travel time is ignored, like every other champion's.
  specs: {
    // Q: Undertow. One hit. Its 20% armor reduction lands with the hit, so it doesn't raise Q's own
    // damage (Eric: count it only if it does; same as Jarvan IV's Q, where the wiki says so).
    // {{st|Physical Damage|{{ap|70 to 270}} {{as|(+ 100% bonus AD)}}}}
    q: {
      source: { url: Q_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "physical", base: [70, 120, 170, 220, 270], ratios: { bonusAd: 1 } }] }],
    },
    // E: Reckless Swing. One hit of true damage, TOTAL AD ratio (the wiki writes "AD").
    // {{st|True Damage|{{ap|70 to 250}} {{as|(+ 50% AD)}}}}
    e: {
      source: { url: E_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "true", base: [70, 115, 160, 205, 250], ratios: { ad: 0.5 } }] }],
    },
  } satisfies Partial<Record<"q" | "w" | "e" | "r", AbilitySpec>>,
} as const;
