// Soraka's game numbers, read from the wiki on 2026-12-02 (patch 26.23). Drafted by scripts/new-champion.mjs.
// Her abilities are plain data (src/simulation/ability-spec.ts): no ability code of her own.
// W (Astral Infusion) and R (Wish) only heal. Her passive (Salvation) only gives move speed.
// Every group of numbers has a `source`: where it was read, and for which patch.
import type { AbilitySpec } from "../simulation/ability-spec.ts";

const WIKI_URL = "https://wiki.leagueoflegends.com/en-us/Soraka/LoL";
const Q_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Soraka/Starcall";
const E_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Soraka/Equinox";

export const soraka = {
  name: "Soraka",

  // Ranged champions stand at their attack range from the dummy (items with an aura check it).
  rangeType: {
    source: { url: WIKI_URL, patch: "26.23" },
    type: "ranged" as const,
    attackRange: 550,
  },

  baseStats: {
    source: { url: WIKI_URL, patch: "26.23" },
    health: { base: 605, perLevel: 88 },
    armor: { base: 32, perLevel: 5 },
    magicResist: { base: 30, perLevel: 1.3 },
    attackDamage: { base: 50, perLevel: 3 },
    attackSpeed: { base: 0.625, bonusPerLevel: 0.0214 },
    moveSpeed: 325,
  },

  adaptiveType: {
    source: { url: WIKI_URL, patch: "26.23" },
    whenTied: "ap" as "ad" | "ap",
  },

  abilities: {
    source: { url: WIKI_URL, patch: "26.23" },
    list: [
      { key: "q", name: "Starcall", maxRank: 5 },
      { key: "w", name: "Astral Infusion", maxRank: 5 },
      { key: "e", name: "Equinox", maxRank: 5 },
      { key: "r", name: "Wish", maxRank: 3 },
    ],
  },

  // The order she levels her abilities (see ability-ranks.ts, recommendedRanks): R whenever possible,
  // then max W, then Q, then E.
  skillOrder: {
    start: ["q", "w", "e"],
    priority: ["r", "w", "q", "e"],
  },

  // Each damaging ability. Hits land at 0 s: travel time is ignored, like every other champion's.
  specs: {
    // Q: Starcall. One hit (the star's fall time is ignored, like a missile's travel time).
    // {{st|Magic Damage|{{ap|85 to 225}} {{as|(+ 35% AP)}}}}
    q: {
      source: { url: Q_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [85, 120, 155, 190, 225], ratios: { ap: 0.35 } }] }],
    },
    // E: Equinox. Damage at cast, then the zone "persists for 1.5 seconds" and "erupts to deal the same
    // damage": 2 hits, at 0 and 1.5 s. The dummy stays inside the zone.
    // {{st|Magic Damage|{{ap|70 to 170}} {{as|(+ 40% AP)}}}}
    e: {
      source: { url: E_URL, patch: "26.23" },
      hits: [
        { time: 0, name: "Zone", parts: [{ type: "magic", base: [70, 95, 120, 145, 170], ratios: { ap: 0.4 } }] },
        { time: 1.5, name: "Eruption", parts: [{ type: "magic", base: [70, 95, 120, 145, 170], ratios: { ap: 0.4 } }] },
      ],
    },
  } satisfies Partial<Record<"q" | "w" | "e" | "r", AbilitySpec>>,
} as const;
