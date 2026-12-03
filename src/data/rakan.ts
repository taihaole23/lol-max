// Rakan's game numbers, read from the wiki on 2026-12-02 (patch 26.23). Drafted by scripts/new-champion.mjs.
// His abilities are plain data (src/simulation/ability-spec.ts): no ability code of his own.
// E (Battle Dance) only shields an ally. His passive (Fey Feathers) isn't modelled.
// Every group of numbers has a `source`: where it was read, and for which patch.
import type { AbilitySpec } from "../simulation/ability-spec.ts";

const WIKI_URL = "https://wiki.leagueoflegends.com/en-us/Rakan/LoL";
const Q_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Rakan/Gleaming_Quill";
const W_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Rakan/Grand_Entrance";
const R_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Rakan/The_Quickness";

export const rakan = {
  name: "Rakan",

  // Ranged champions stand at their attack range from the dummy (items with an aura check it).
  rangeType: {
    source: { url: WIKI_URL, patch: "26.23" },
    type: "melee" as const,
    attackRange: 300,
  },

  baseStats: {
    source: { url: WIKI_URL, patch: "26.23" },
    health: { base: 610, perLevel: 99 },
    armor: { base: 30, perLevel: 4.9 },
    magicResist: { base: 32, perLevel: 2.05 },
    attackDamage: { base: 62, perLevel: 3.5 },
    attackSpeed: { base: 0.635, bonusPerLevel: 0.03 },
    moveSpeed: 335,
  },

  adaptiveType: {
    source: { url: WIKI_URL, patch: "26.23" },
    whenTied: "ap" as "ad" | "ap",
  },

  abilities: {
    source: { url: WIKI_URL, patch: "26.23" },
    list: [
      { key: "q", name: "Gleaming Quill", maxRank: 5 },
      { key: "w", name: "Grand Entrance", maxRank: 5 },
      { key: "e", name: "Battle Dance", maxRank: 5 },
      { key: "r", name: "The Quickness", maxRank: 3 },
    ],
  },

  // The order he levels his abilities (see ability-ranks.ts, recommendedRanks): R whenever possible,
  // then max W, then E, then Q.
  skillOrder: {
    start: ["w", "q", "e"],
    priority: ["r", "w", "e", "q"],
  },

  // Each damaging ability. Hits land at 0 s: travel time is ignored, like every other champion's.
  specs: {
    // Q: Gleaming Quill. One hit.
    // {{st|Magic Damage|{{ap|70 to 250}} {{as|(+ 70% AP)}}}}
    q: {
      source: { url: Q_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [70, 115, 160, 205, 250], ratios: { ap: 0.7 } }] }],
    },
    // W: Grand Entrance. The dash is ignored, but the hit lands "after a 0.35-second delay upon arrival".
    // {{st|Magic Damage|{{ap|70 to 270}} {{as|(+ 80% AP)}}}}
    w: {
      source: { url: W_URL, patch: "26.23" },
      hits: [{ time: 0.35, parts: [{ type: "magic", base: [70, 120, 170, 220, 270], ratios: { ap: 0.8 } }] }],
    },
    // R: The Quickness. It "cannot affect the same enemy more than once": one hit.
    // {{st|Magic Damage|{{ap|100 to 300}} {{as|(+ 50% AP)}}}}
    r: {
      source: { url: R_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [100, 200, 300], ratios: { ap: 0.5 } }] }],
    },
  } satisfies Partial<Record<"q" | "w" | "e" | "r", AbilitySpec>>,
} as const;
