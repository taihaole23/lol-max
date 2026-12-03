// Nocturne's game numbers, read from the wiki on 2026-12-02 (patch 26.23). Drafted by scripts/new-champion.mjs.
// His abilities are plain data (src/simulation/ability-spec.ts): no ability code of his own.
// W (Shroud of Darkness) only gives attack speed and a spell shield. His passive (Umbra Blades) isn't modelled.
// Every group of numbers has a `source`: where it was read, and for which patch.
import type { AbilitySpec } from "../simulation/ability-spec.ts";

const WIKI_URL = "https://wiki.leagueoflegends.com/en-us/Nocturne/LoL";
const Q_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Nocturne/Duskbringer";
const E_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Nocturne/Unspeakable_Horror";
const R_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Nocturne/Paranoia";

export const nocturne = {
  name: "Nocturne",

  // Ranged champions stand at their attack range from the dummy (items with an aura check it).
  rangeType: {
    source: { url: WIKI_URL, patch: "26.23" },
    type: "melee" as const,
    attackRange: 125,
  },

  baseStats: {
    source: { url: WIKI_URL, patch: "26.23" },
    health: { base: 640, perLevel: 109 },
    armor: { base: 36, perLevel: 4.2 },
    magicResist: { base: 32, perLevel: 1.55 },
    attackDamage: { base: 62, perLevel: 2.6 },
    attackSpeed: { base: 0.721, bonusPerLevel: 0.027 },
    moveSpeed: 345,
  },

  adaptiveType: {
    source: { url: WIKI_URL, patch: "26.23" },
    whenTied: "ad" as "ad" | "ap",
  },

  abilities: {
    source: { url: WIKI_URL, patch: "26.23" },
    list: [
      { key: "q", name: "Duskbringer", maxRank: 5 },
      { key: "w", name: "Shroud of Darkness", maxRank: 5 },
      { key: "e", name: "Unspeakable Horror", maxRank: 5 },
      { key: "r", name: "Paranoia", maxRank: 3 },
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
    // Q: Duskbringer. One hit. The bonus AD from its own trail doesn't count: "Duskbringer's damage is
    // not increased by the bonus AD gained from its trail" (wiki notes).
    // {{st|Physical damage|{{ap|65 to 225}} {{as|(+ 85% bonus AD)}}}}
    q: {
      source: { url: Q_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "physical", base: [65, 105, 145, 185, 225], ratios: { bonusAd: 0.85 } }] }],
    },
    // E: Unspeakable Horror. "Every 0.5 seconds over the duration" of 2 s: 4 ticks, each a quarter of
    // the total, at 0.5, 1, 1.5 and 2 s.
    // {{st|Total Magic Damage|{{ap|80 to 260}} {{as|(+ 100% AP)}}|Magic Damage per Tick|{{ap|80/4 to 260/4}} {{as|(+ {{ap|100/4}}% AP)}}}}
    e: {
      source: { url: E_URL, patch: "26.23" },
      hits: [0.5, 1, 1.5, 2].map((time) => ({
        time,
        parts: [{ type: "magic" as const, base: [20, 31.25, 42.5, 53.75, 65], ratios: { ap: 0.25 } }],
      })),
    },
    // R: Paranoia. Only the recast deals damage: one hit when he arrives (the dash is ignored).
    // {{st|Physical Damage|{{ap|150|275|400}} {{as|(+ 120% bonus AD)}}}}
    r: {
      source: { url: R_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "physical", base: [150, 275, 400], ratios: { bonusAd: 1.2 } }] }],
    },
  } satisfies Partial<Record<"q" | "w" | "e" | "r", AbilitySpec>>,
} as const;
