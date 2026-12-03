// Sona's game numbers, read from the wiki on 2026-12-02 (patch 26.23). Drafted by scripts/new-champion.mjs.
// Her abilities are plain data (src/simulation/ability-spec.ts): no ability code of her own.
// W (Aria of Perseverance) only heals and shields, E (Song of Celerity) only gives move speed.
// Her passive (Power Chord) isn't modelled.
// Every group of numbers has a `source`: where it was read, and for which patch.
import type { AbilitySpec } from "../simulation/ability-spec.ts";

const WIKI_URL = "https://wiki.leagueoflegends.com/en-us/Sona/LoL";
const Q_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Sona/Hymn_of_Valor";
const R_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Sona/Crescendo";

export const sona = {
  name: "Sona",

  // Ranged champions stand at their attack range from the dummy (items with an aura check it).
  rangeType: {
    source: { url: WIKI_URL, patch: "26.23" },
    type: "ranged" as const,
    attackRange: 550,
  },

  baseStats: {
    source: { url: WIKI_URL, patch: "26.23" },
    health: { base: 550, perLevel: 91 },
    armor: { base: 26, perLevel: 4.2 },
    magicResist: { base: 30, perLevel: 1.3 },
    attackDamage: { base: 49, perLevel: 3 },
    attackSpeed: { base: 0.644, bonusPerLevel: 0.023 },
    moveSpeed: 325,
  },

  adaptiveType: {
    source: { url: WIKI_URL, patch: "26.23" },
    whenTied: "ap" as "ad" | "ap",
  },

  abilities: {
    source: { url: WIKI_URL, patch: "26.23" },
    list: [
      { key: "q", name: "Hymn of Valor", maxRank: 5 },
      { key: "w", name: "Aria of Perseverance", maxRank: 5 },
      { key: "e", name: "Song of Celerity", maxRank: 5 },
      { key: "r", name: "Crescendo", maxRank: 3 },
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
    // Q: Hymn of Valor. One bolt hits the dummy. The empowered attack it sets up (Melody) isn't
    // counted: it needs a basic attack.
    // {{st|Magic Damage|{{ap|50 to 190}} {{as|(+ 40% AP)}}}}
    q: {
      source: { url: Q_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [50, 85, 120, 155, 190], ratios: { ap: 0.4 } }] }],
    },
    // R: Crescendo. One hit.
    // {{st|Magic Damage|{{ap|150|250|350}} {{as|(+ 50% AP)}}}}
    r: {
      source: { url: R_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [150, 250, 350], ratios: { ap: 0.5 } }] }],
    },
  } satisfies Partial<Record<"q" | "w" | "e" | "r", AbilitySpec>>,
} as const;
