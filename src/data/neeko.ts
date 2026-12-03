// Neeko's game numbers, read from the wiki on 2026-12-02 (patch 26.23). Drafted by scripts/new-champion.mjs.
// Her abilities are plain data (src/simulation/ability-spec.ts): no ability code of her own.
// W (Shapesplitter) is "coming soon": its damage is a passive on her empowered basic attack, which the
// specs can't say yet (tier 2). Her passive (Inherent Glamour) deals no damage.
// Every group of numbers has a `source`: where it was read, and for which patch.
import type { AbilitySpec } from "../simulation/ability-spec.ts";

const WIKI_URL = "https://wiki.leagueoflegends.com/en-us/Neeko/LoL";
const Q_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Neeko/Blooming_Burst";
const E_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Neeko/Tangle-Barbs";
const R_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Neeko/Pop_Blossom";

export const neeko = {
  name: "Neeko",

  // Ranged champions stand at their attack range from the dummy (items with an aura check it).
  rangeType: {
    source: { url: WIKI_URL, patch: "26.23" },
    type: "ranged" as const,
    attackRange: 550,
  },

  baseStats: {
    source: { url: WIKI_URL, patch: "26.23" },
    health: { base: 610, perLevel: 104 },
    armor: { base: 21, perLevel: 5.2 },
    magicResist: { base: 30, perLevel: 1.3 },
    attackDamage: { base: 48, perLevel: 2.5 },
    attackSpeed: { base: 0.625, bonusPerLevel: 0.035 },
    moveSpeed: 340,
  },

  adaptiveType: {
    source: { url: WIKI_URL, patch: "26.23" },
    whenTied: "ap" as "ad" | "ap",
  },

  abilities: {
    source: { url: WIKI_URL, patch: "26.23" },
    list: [
      { key: "q", name: "Blooming Burst", maxRank: 5 },
      { key: "w", name: "Shapesplitter", maxRank: 5 },
      { key: "e", name: "Tangle-Barbs", maxRank: 5 },
      { key: "r", name: "Pop Blossom", maxRank: 3 },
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
    // Q: Blooming Burst. The dummy is a champion, so the seed "blooms after 0.75 seconds to burst
    // again ... up to 2 times per cast": the first burst + 2 blooms, at 0, 0.75 and 1.5 s.
    // {{st|Initial Magic Damage|{{ap|60 to 260}} {{as|(+ 60% AP)}}}}
    // {{st|Subsequent Magic Damage|{{ap|35 to 135}} {{as|(+ 25% AP)}}|...}}
    q: {
      source: { url: Q_URL, patch: "26.23" },
      hits: [
        { time: 0, name: "Burst", parts: [{ type: "magic", base: [60, 110, 160, 210, 260], ratios: { ap: 0.6 } }] },
        { time: 0.75, name: "Bloom 1", parts: [{ type: "magic", base: [35, 60, 85, 110, 135], ratios: { ap: 0.25 } }] },
        { time: 1.5, name: "Bloom 2", parts: [{ type: "magic", base: [35, 60, 85, 110, 135], ratios: { ap: 0.25 } }] },
      ],
    },
    // E: Tangle-Barbs. One hit.
    // {{st|Magic Damage|{{ap|80 to 220}} {{as|(+ 65% AP)}}}}
    e: {
      source: { url: E_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [80, 115, 150, 185, 220], ratios: { ap: 0.65 } }] }],
    },
    // R: Pop Blossom. One hit when she lands. Combat starts then (the wind-up is like Caitlyn's R channel).
    // {{st|Magic Damage|{{ap|150 to 550}} {{as|(+ 120% AP)}}}}
    r: {
      source: { url: R_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [150, 350, 550], ratios: { ap: 1.2 } }] }],
    },
  } satisfies Partial<Record<"q" | "w" | "e" | "r", AbilitySpec>>,
} as const;
