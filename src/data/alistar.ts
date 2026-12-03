// Alistar's game numbers, read from the wiki on 2026-12-02 (patch 26.23). Drafted by scripts/new-champion.mjs.
// His abilities are plain data (src/simulation/ability-spec.ts): no ability code of his own.
// R (Unbreakable Will) only reduces the damage he takes. E's stun attack at 5 stacks isn't counted: it
// needs a basic attack, and its damage grows with his level, which the specs can't say yet.
// Every group of numbers has a `source`: where it was read, and for which patch.
import type { AbilitySpec } from "../simulation/ability-spec.ts";

const WIKI_URL = "https://wiki.leagueoflegends.com/en-us/Alistar/LoL";
const Q_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Alistar/Pulverize";
const W_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Alistar/Headbutt";
const E_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Alistar/Trample";

export const alistar = {
  name: "Alistar",

  // Ranged champions stand at their attack range from the dummy (items with an aura check it).
  rangeType: {
    source: { url: WIKI_URL, patch: "26.23" },
    type: "melee" as const,
    attackRange: 125,
  },

  baseStats: {
    source: { url: WIKI_URL, patch: "26.23" },
    health: { base: 685, perLevel: 120 },
    armor: { base: 40, perLevel: 4.7 },
    magicResist: { base: 32, perLevel: 2.05 },
    attackDamage: { base: 62, perLevel: 3.75 },
    attackSpeed: { base: 0.625, bonusPerLevel: 0.02125 },
    moveSpeed: 335,
  },

  adaptiveType: {
    source: { url: WIKI_URL, patch: "26.23" },
    whenTied: "ap" as "ad" | "ap",
  },

  abilities: {
    source: { url: WIKI_URL, patch: "26.23" },
    list: [
      { key: "q", name: "Pulverize", maxRank: 5 },
      { key: "w", name: "Headbutt", maxRank: 5 },
      { key: "e", name: "Trample", maxRank: 5 },
      { key: "r", name: "Unbreakable Will", maxRank: 3 },
    ],
  },

  // The order he levels his abilities (see ability-ranks.ts, recommendedRanks): R whenever possible,
  // then max Q, then E, then W.
  skillOrder: {
    start: ["q", "w", "e"],
    priority: ["r", "q", "e", "w"],
  },

  // Each damaging ability. Hits land at 0 s: travel time is ignored, like every other champion's.
  specs: {
    // Q: Pulverize. One hit.
    // {{st|Magic Damage|{{ap|60 to 220}} {{as|(+ 80% AP)}}}}
    q: {
      source: { url: Q_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [60, 100, 140, 180, 220], ratios: { ap: 0.8 } }] }],
    },
    // W: Headbutt. One hit (the dash's travel time is ignored).
    // {{st|Magic Damage|{{ap|55 to 275}} {{as|(+ 100% AP)}}}}
    w: {
      source: { url: W_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [55, 110, 165, 220, 275], ratios: { ap: 1 } }] }],
    },
    // E: Trample. "Tramples the ground around him every 0.5 seconds over 5 seconds": 10 stomps, each a
    // tenth of the total, at 0.5, 1, ... 5 s. The stun attack at 5 stacks isn't counted (see the top).
    // {{st|Magic Damage Per Tick|{{ap|80/10 to 200/10}} {{as|(+ {{ap|70/10}}% AP)}}|Total Magic Damage|{{ap|80 to 200}} {{as|(+ 70% AP)}}}}
    e: {
      source: { url: E_URL, patch: "26.23" },
      hits: [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((time) => ({
        time,
        parts: [{ type: "magic" as const, base: [8, 11, 14, 17, 20], ratios: { ap: 0.07 } }],
      })),
    },
  } satisfies Partial<Record<"q" | "w" | "e" | "r", AbilitySpec>>,
} as const;
