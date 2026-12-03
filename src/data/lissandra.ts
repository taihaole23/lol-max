// Lissandra's game numbers, read from the wiki on 2026-12-02 (patch 26.23). Drafted by scripts/new-champion.mjs.
// Her abilities are plain data (src/simulation/ability-spec.ts): no ability code of her own.
// Her passive (Iceborn Subjugation) isn't modelled.
// Every group of numbers has a `source`: where it was read, and for which patch.
import type { AbilitySpec } from "../simulation/ability-spec.ts";

const WIKI_URL = "https://wiki.leagueoflegends.com/en-us/Lissandra/LoL";
const Q_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Lissandra/Ice_Shard";
const W_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Lissandra/Ring_of_Frost";
const E_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Lissandra/Glacial_Path";
const R_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Lissandra/Frozen_Tomb";

export const lissandra = {
  name: "Lissandra",

  // Ranged champions stand at their attack range from the dummy (items with an aura check it).
  rangeType: {
    source: { url: WIKI_URL, patch: "26.23" },
    type: "ranged" as const,
    attackRange: 550,
  },

  baseStats: {
    source: { url: WIKI_URL, patch: "26.23" },
    health: { base: 620, perLevel: 110 },
    armor: { base: 22, perLevel: 4.2 },
    magicResist: { base: 30, perLevel: 1.3 },
    attackDamage: { base: 55, perLevel: 2.7 },
    attackSpeed: { base: 0.656, bonusPerLevel: 0.015 },
    moveSpeed: 325,
  },

  adaptiveType: {
    source: { url: WIKI_URL, patch: "26.23" },
    whenTied: "ap" as "ad" | "ap",
  },

  abilities: {
    source: { url: WIKI_URL, patch: "26.23" },
    list: [
      { key: "q", name: "Ice Shard", maxRank: 5 },
      { key: "w", name: "Ring of Frost", maxRank: 5 },
      { key: "e", name: "Glacial Path", maxRank: 5 },
      { key: "r", name: "Frozen Tomb", maxRank: 3 },
    ],
  },

  // The order she levels her abilities (see ability-ranks.ts, recommendedRanks): R whenever possible,
  // then max Q, then W, then E.
  skillOrder: {
    start: ["q", "w", "e"],
    priority: ["r", "q", "w", "e"],
  },

  // Each damaging ability. Hits land at 0 s: travel time is ignored, like every other champion's.
  specs: {
    // Q: Ice Shard. One hit.
    // {{st|Magic Damage|{{ap|80 to 220}} {{as|(+ 75% AP)}}}}
    q: {
      source: { url: Q_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [80, 115, 150, 185, 220], ratios: { ap: 0.75 } }] }],
    },
    // W: Ring of Frost. One hit.
    // {{st|Magic Damage|{{ap|70 to 210}} {{as|(+ 70% AP)}}}}
    w: {
      source: { url: W_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [70, 105, 140, 175, 210], ratios: { ap: 0.7 } }] }],
    },
    // E: Glacial Path. The claw hits once.
    // {{st|Magic Damage|{{ap|70 to 210}} {{as|(+ 60% AP)}}}}
    e: {
      source: { url: E_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [70, 105, 140, 175, 210], ratios: { ap: 0.6 } }] }],
    },
    // R: Frozen Tomb, cast on the dummy. The ice field damages an enemy only "once every 4 seconds",
    // so one hit.
    // {{st|Magic Damage|{{ap|150 to 350}} {{as|(+ 75% AP)}}}}
    r: {
      source: { url: R_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [150, 250, 350], ratios: { ap: 0.75 } }] }],
    },
  } satisfies Partial<Record<"q" | "w" | "e" | "r", AbilitySpec>>,
} as const;
