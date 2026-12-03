// Quinn's game numbers, read from the wiki on 2026-12-02 (patch 26.23). Drafted by scripts/new-champion.mjs.
// Her abilities are plain data (src/simulation/ability-spec.ts): no ability code of her own.
// W (Heightened Senses) only gives attack speed, move speed and sight. Her passive (Harrier) isn't modelled.
// Every group of numbers has a `source`: where it was read, and for which patch.
import type { AbilitySpec } from "../simulation/ability-spec.ts";

const WIKI_URL = "https://wiki.leagueoflegends.com/en-us/Quinn/LoL";
const Q_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Quinn/Blinding_Assault";
const E_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Quinn/Vault";
const R_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Quinn/Skystrike";

export const quinn = {
  name: "Quinn",

  // Ranged champions stand at their attack range from the dummy (items with an aura check it).
  rangeType: {
    source: { url: WIKI_URL, patch: "26.23" },
    type: "ranged" as const,
    attackRange: 525,
  },

  baseStats: {
    source: { url: WIKI_URL, patch: "26.23" },
    health: { base: 565, perLevel: 107 },
    armor: { base: 28, perLevel: 4.7 },
    magicResist: { base: 33, perLevel: 1.1 },
    attackDamage: { base: 59, perLevel: 3.2 },
    attackSpeed: { base: 0.668, bonusPerLevel: 0.031 },
    moveSpeed: 330,
  },

  adaptiveType: {
    source: { url: WIKI_URL, patch: "26.23" },
    whenTied: "ad" as "ad" | "ap",
  },

  abilities: {
    source: { url: WIKI_URL, patch: "26.23" },
    list: [
      { key: "q", name: "Blinding Assault", maxRank: 5 },
      { key: "w", name: "Heightened Senses", maxRank: 5 },
      { key: "e", name: "Vault", maxRank: 5 },
      { key: "r", name: "Behind Enemy Lines", maxRank: 3 },
    ],
  },

  // The order she levels her abilities (see ability-ranks.ts, recommendedRanks): R whenever possible,
  // then max Q, then E, then W.
  skillOrder: {
    start: ["q", "e", "w"],
    priority: ["r", "q", "e", "w"],
  },

  // Each damaging ability. Hits land at 0 s: travel time is ignored, like every other champion's.
  specs: {
    // Q: Blinding Assault. One hit, physical, with a BONUS AD ratio that grows by rank and an AP ratio.
    // {{st|Physical Damage|{{ap|65 to 205}} {{as|(+ {{ap|80 to 100}}% bonus AD)}} {{as|(+ 50% AP)}}}}
    q: {
      source: { url: Q_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "physical", base: [65, 100, 135, 170, 205], ratios: { bonusAd: [0.8, 0.85, 0.9, 0.95, 1], ap: 0.5 } }] }],
    },
    // E: Vault. One hit.
    // {{st|Physical damage|{{ap|40 to 140}} {{as|(+ 20% bonus AD)}}}}
    e: {
      source: { url: E_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "physical", base: [40, 65, 90, 115, 140], ratios: { bonusAd: 0.2 } }] }],
    },
    // R: Behind Enemy Lines deals no damage itself; after its 2 s channel she casts Skystrike, which
    // does. Combat starts then (like Caitlyn's R channel): one hit.
    // {{st|Physical Damage|{{ap|60 to 120}} {{as|(+ 35% bonus AD)}}}}  (Template:Data_Quinn/Skystrike)
    r: {
      source: { url: R_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "physical", base: [60, 90, 120], ratios: { bonusAd: 0.35 } }] }],
    },
  } satisfies Partial<Record<"q" | "w" | "e" | "r", AbilitySpec>>,
} as const;
