// Orianna's game numbers, read from the wiki on 2026-12-02 (patch 26.23). Drafted by scripts/new-champion.mjs.
// Her abilities are plain data (src/simulation/ability-spec.ts): no ability code of her own.
// Her passive (Clockwork Windup) isn't modelled.
// Every group of numbers has a `source`: where it was read, and for which patch.
import type { AbilitySpec } from "../simulation/ability-spec.ts";

const WIKI_URL = "https://wiki.leagueoflegends.com/en-us/Orianna/LoL";
const Q_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Orianna/Command:_Attack";
const W_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Orianna/Command:_Dissonance";
const E_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Orianna/Command:_Protect";
const R_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Orianna/Command:_Shockwave";

export const orianna = {
  name: "Orianna",

  // Ranged champions stand at their attack range from the dummy (items with an aura check it).
  rangeType: {
    source: { url: WIKI_URL, patch: "26.23" },
    type: "ranged" as const,
    attackRange: 525,
  },

  baseStats: {
    source: { url: WIKI_URL, patch: "26.23" },
    health: { base: 565, perLevel: 110 },
    armor: { base: 20, perLevel: 4.2 },
    magicResist: { base: 26, perLevel: 1.3 },
    attackDamage: { base: 44, perLevel: 2.6 },
    attackSpeed: { base: 0.658, bonusPerLevel: 0.035 },
    moveSpeed: 325,
  },

  adaptiveType: {
    source: { url: WIKI_URL, patch: "26.23" },
    whenTied: "ap" as "ad" | "ap",
  },

  abilities: {
    source: { url: WIKI_URL, patch: "26.23" },
    list: [
      { key: "q", name: "Command: Attack", maxRank: 5 },
      { key: "w", name: "Command: Dissonance", maxRank: 5 },
      { key: "e", name: "Command: Protect", maxRank: 5 },
      { key: "r", name: "Command: Shockwave", maxRank: 3 },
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
    // Q: Command: Attack. Full damage to the first enemy hit (the dummy).
    // {{st|Magic Damage|{{ap|60 to 180}} {{as|(+ 60% AP)}}|Reduced Damage|...}}
    q: {
      source: { url: Q_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [60, 90, 120, 150, 180], ratios: { ap: 0.6 } }] }],
    },
    // W: Command: Dissonance. One pulse.
    // {{st|Magic Damage|{{ap|70 to 230}} {{as|(+ 85% AP)}}}}
    w: {
      source: { url: W_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [70, 110, 150, 190, 230], ratios: { ap: 0.85 } }] }],
    },
    // E: Command: Protect. The ball flies back to her through the dummy: one hit.
    // {{st|Magic Damage|{{ap|60 to 180}} {{as|(+ 30% AP)}}}}
    e: {
      source: { url: E_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [60, 90, 120, 150, 180], ratios: { ap: 0.3 } }] }],
    },
    // R: Command: Shockwave. One hit.
    // {{st|Magic Damage|{{ap|225 to 475}} {{as|(+ 110% AP)}}}}
    r: {
      source: { url: R_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [225, 350, 475], ratios: { ap: 1.1 } }] }],
    },
  } satisfies Partial<Record<"q" | "w" | "e" | "r", AbilitySpec>>,
} as const;
