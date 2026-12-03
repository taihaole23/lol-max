// Jarvan IV's game numbers, read from the wiki on 2026-12-02 (patch 26.23). Drafted by scripts/new-champion.mjs.
// His abilities are plain data (src/simulation/ability-spec.ts): no ability code of his own.
// W (Golden Aegis) only slows and shields. His passive (Martial Cadence) isn't modelled.
// Every group of numbers has a `source`: where it was read, and for which patch.
import type { AbilitySpec } from "../simulation/ability-spec.ts";

const WIKI_URL = "https://wiki.leagueoflegends.com/en-us/Jarvan_IV/LoL";
const Q_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Jarvan_IV/Dragon_Strike";
const E_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Jarvan_IV/Demacian_Standard";
const R_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Jarvan_IV/Cataclysm";

export const jarvaniv = {
  name: "Jarvan IV",

  // Ranged champions stand at their attack range from the dummy (items with an aura check it).
  rangeType: {
    source: { url: WIKI_URL, patch: "26.23" },
    type: "melee" as const,
    attackRange: 175,
  },

  baseStats: {
    source: { url: WIKI_URL, patch: "26.23" },
    health: { base: 640, perLevel: 104 },
    armor: { base: 36, perLevel: 4.6 },
    magicResist: { base: 32, perLevel: 2.05 },
    attackDamage: { base: 64, perLevel: 3 },
    attackSpeed: { base: 0.658, bonusPerLevel: 0.025 },
    moveSpeed: 340,
  },

  adaptiveType: {
    source: { url: WIKI_URL, patch: "26.23" },
    whenTied: "ad" as "ad" | "ap",
  },

  abilities: {
    source: { url: WIKI_URL, patch: "26.23" },
    list: [
      { key: "q", name: "Dragon Strike", maxRank: 5 },
      { key: "w", name: "Golden Aegis", maxRank: 5 },
      { key: "e", name: "Demacian Standard", maxRank: 5 },
      { key: "r", name: "Cataclysm", maxRank: 3 },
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
    // Q: Dragon Strike. One hit. Its armor reduction isn't counted: "The armor reduction is applied
    // after the damage. The damage dealt does not benefit from it" (wiki notes).
    // {{st|Physical Damage|{{ap|90 to 250}} {{as|(+ 145% bonus AD)}}}}
    q: {
      source: { url: Q_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "physical", base: [90, 130, 170, 210, 250], ratios: { bonusAd: 1.45 } }] }],
    },
    // E: Demacian Standard. The flag's landing hit.
    // {{st|Magic Damage|{{ap|80 to 240}} {{as|(+ 80% AP)}}}}
    e: {
      source: { url: E_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [80, 120, 160, 200, 240], ratios: { ap: 0.8 } }] }],
    },
    // R: Cataclysm. One hit when he lands (the leap's travel time is ignored).
    // {{st|Physical Damage|{{ap|200 to 450}} {{as|(+ 180% bonus AD)}}}}
    r: {
      source: { url: R_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "physical", base: [200, 325, 450], ratios: { bonusAd: 1.8 } }] }],
    },
  } satisfies Partial<Record<"q" | "w" | "e" | "r", AbilitySpec>>,
} as const;
