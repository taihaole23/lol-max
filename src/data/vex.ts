// Vex's game numbers, read from the wiki on 2026-12-02 (patch 26.23). Drafted by scripts/new-champion.mjs.
// Her abilities are plain data (src/simulation/ability-spec.ts): no ability code of her own.
// Her passive (Doom 'n Gloom) isn't modelled.
// Every group of numbers has a `source`: where it was read, and for which patch.
import type { AbilitySpec } from "../simulation/ability-spec.ts";

const WIKI_URL = "https://wiki.leagueoflegends.com/en-us/Vex/LoL";
const Q_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Vex/Mistral_Bolt";
const W_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Vex/Personal_Space";
const E_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Vex/Looming_Darkness";
const R_URL = "https://wiki.leagueoflegends.com/en-us/Template:Data_Vex/Shadow_Surge";

export const vex = {
  name: "Vex",

  // Ranged champions stand at their attack range from the dummy (items with an aura check it).
  rangeType: {
    source: { url: WIKI_URL, patch: "26.23" },
    type: "ranged" as const,
    attackRange: 550,
  },

  baseStats: {
    source: { url: WIKI_URL, patch: "26.23" },
    health: { base: 590, perLevel: 104 },
    armor: { base: 23, perLevel: 4.45 },
    magicResist: { base: 28, perLevel: 1.3 },
    attackDamage: { base: 54, perLevel: 2.75 },
    attackSpeed: { base: 0.669, bonusPerLevel: 0.01 },
    moveSpeed: 335,
  },

  adaptiveType: {
    source: { url: WIKI_URL, patch: "26.23" },
    whenTied: "ap" as "ad" | "ap",
  },

  abilities: {
    source: { url: WIKI_URL, patch: "26.23" },
    list: [
      { key: "q", name: "Mistral Bolt", maxRank: 5 },
      { key: "w", name: "Personal Space", maxRank: 5 },
      { key: "e", name: "Looming Darkness", maxRank: 5 },
      { key: "r", name: "Shadow Surge", maxRank: 3 },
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
    // Q: Mistral Bolt. One hit.
    // {{st|Magic Damage|{{ap|70 to 250}} {{as|(+ 70% AP)}}}}
    q: {
      source: { url: Q_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [70, 115, 160, 205, 250], ratios: { ap: 0.7 } }] }],
    },
    // W: Personal Space. One hit (the shield isn't damage).
    // {{st|Magic Damage|{{ap|80 to 240}} {{as|(+ 30% AP)}}}}
    w: {
      source: { url: W_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [80, 120, 160, 200, 240], ratios: { ap: 0.3 } }] }],
    },
    // E: Looming Darkness. One hit, with an AP ratio that grows by rank.
    // {{st|Magic Damage|{{ap|50 to 130}} {{as|(+ {{ap|40 to 60}}% AP)}}}}
    e: {
      source: { url: E_URL, patch: "26.23" },
      hits: [{ time: 0, parts: [{ type: "magic", base: [50, 70, 90, 110, 130], ratios: { ap: [0.4, 0.45, 0.5, 0.55, 0.6] } }] }],
    },
    // R: Shadow Surge. The shadow hits and marks the dummy, and she recasts right away (like Akali's
    // recasts): the dash is ignored, so both land at 0 s. The free cast after a takedown isn't counted
    // (the dummy never dies).
    // {{st|Magic Damage|{{ap|75 to 175}} {{as|(+ 20% AP)}}}}
    // {{st|Magic Damage|{{ap|150 to 350}} {{as|(+ 50% AP)}}|Total Magic Damage|...}}  (recast)
    r: {
      source: { url: R_URL, patch: "26.23" },
      hits: [
        { time: 0, name: "Shadow", parts: [{ type: "magic", base: [75, 125, 175], ratios: { ap: 0.2 } }] },
        { time: 0, name: "Recast", parts: [{ type: "magic", base: [150, 250, 350], ratios: { ap: 0.5 } }] },
      ],
    },
  } satisfies Partial<Record<"q" | "w" | "e" | "r", AbilitySpec>>,
} as const;
