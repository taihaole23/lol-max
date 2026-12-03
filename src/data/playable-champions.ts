// The champions the user can pick to build for (the attacker, not the dummy).
// Adding a champion: run `node scripts/new-champion.mjs <Name>` for a draft data file, finish it, and add
// it to `playableChampions`, `modelledAbilities` and `noDamageAbilities` below. If every ability fits
// the data shape in src/simulation/ability-spec.ts (Lux, Caitlyn, Veigar, Ezreal), that's all: no code.
// Champions with unusual abilities (Katarina's daggers, Yone's crits) have their own code instead,
// listed in src/simulation/abilities.ts. NOTES.md has the full checklist ("Adding a champion").
import type { AbilitySpec } from "../simulation/ability-spec.ts";
import { akali } from "./akali.ts";
import { alistar } from "./alistar.ts";
import { caitlyn } from "./caitlyn.ts";
import { ezreal } from "./ezreal.ts";
import { garen } from "./garen.ts";
import { jarvaniv } from "./jarvaniv.ts";
import { katarina } from "./katarina.ts";
import { lissandra } from "./lissandra.ts";
import { lux } from "./lux.ts";
import { neeko } from "./neeko.ts";
import { nocturne } from "./nocturne.ts";
import { olaf } from "./olaf.ts";
import { orianna } from "./orianna.ts";
import { quinn } from "./quinn.ts";
import { rakan } from "./rakan.ts";
import { sona } from "./sona.ts";
import { soraka } from "./soraka.ts";
import { veigar } from "./veigar.ts";
import { vex } from "./vex.ts";
import { yone } from "./yone.ts";

// Every champion has these 4 ability keys.
export type AbilityKey = "q" | "w" | "e" | "r";

// The parts of a champion's data file that the shared code reads (stats, ranks, the page).
// Each data file also holds its own ability numbers (Katarina: deathLotus, shunpo...), which only
// that champion's ability code reads.
export type ChampionKit = {
  name: string;
  // Melee champions can't buy ranged-only items (Runaan's Hurricane) and stand next to the dummy.
  // Ranged champions stand at their attack range (wiki, edge to edge), and get items' ranged numbers.
  rangeType: { source: { url: string; patch: string }; type: "melee" } | { source: { url: string; patch: string }; type: "ranged"; attackRange: number };
  baseStats: {
    source: { url: string; patch: string };
    health: { base: number; perLevel: number };
    armor: { base: number; perLevel: number };
    magicResist: { base: number; perLevel: number };
    attackDamage: { base: number; perLevel: number };
    attackSpeed: { base: number; bonusPerLevel: number };
    moveSpeed: number;
  };
  adaptiveType: { source: { url: string; patch: string }; whenTied: "ad" | "ap" };
  abilities: {
    source: { url: string; patch: string };
    list: readonly { key: AbilityKey; name: string; maxRank: number }[];
  };
  // The usual skill order (see ability-ranks.ts, recommendedRanks).
  skillOrder: { start: readonly AbilityKey[]; priority: readonly AbilityKey[] };
  // Only champions whose passive changes critical strikes (Yone). See championStats.
  critPassive?: {
    source: { url: string; patch: string };
    critChanceMultiplier: number; // item crit chance × this (then capped at 100%)
    bonusAdPerExcessCrit: number; // bonus AD per 100% crit chance over the cap
    critDamageModifier: number; // his crits deal this share of the usual crit damage
  };
  // Only champions whose passive gives AP per stack (Veigar). The page shows a box for the stacks,
  // filled in by each stage preset and editable.
  stackPassive?: {
    source: { url: string; patch: string };
    name: string; // "Phenomenal Evil"
    apPerStack: number;
    stagePresets: { early: number; mid: number; late: number; full: number };
  };
  // Abilities described as data (src/simulation/ability-spec.ts). Champions with their own ability
  // code (Katarina, Akali, Yone, Garen) leave this out.
  specs?: Partial<Record<AbilityKey, AbilitySpec>>;
};

// `satisfies` checks each entry has every ChampionKit field, without forgetting the exact
// numbers in the data files.
export const playableChampions = {
  katarina,
  akali,
  yone,
  garen,
  lux,
  caitlyn,
  veigar,
  ezreal,
  alistar,
  jarvaniv,
  lissandra,
  nocturne,
  olaf,
  rakan,
  neeko,
  orianna,
  quinn,
  sona,
  soraka,
  vex,
} satisfies Record<string, ChampionKit>;

// "katarina" | "akali" | ...
export type PlayableChampionId = keyof typeof playableChampions;

// The champion's data, seen as a ChampionKit (so optional parts like `stackPassive` can be read for
// any champion, not only the ones that have them).
export const kitOf = (champion: PlayableChampionId): ChampionKit => playableChampions[champion];

export const isPlayableChampion = (slug: string): slug is PlayableChampionId => slug in playableChampions;

// The abilities whose damage the site can work out for at least one champion, and what the type is
// called in the code. Which ones each champion has is in `modelledAbilities` (Yone's W deals damage,
// Katarina's and Akali's don't).
export const damageAbilities = ["q", "w", "e", "r"] as const;
export type DamageAbilityKey = (typeof damageAbilities)[number];

export const modelledAbilities: Record<PlayableChampionId, readonly DamageAbilityKey[]> = {
  katarina: ["q", "e", "r"],
  akali: ["q", "e", "r"],
  yone: ["q", "w", "r"],
  garen: ["q", "e", "r"],
  lux: ["q", "e", "r"],
  caitlyn: ["q", "e", "r"],
  veigar: ["q", "w", "r"],
  ezreal: ["q", "w", "e", "r"],
  alistar: ["q", "w", "e"],
  jarvaniv: ["q", "e", "r"],
  lissandra: ["q", "w", "e", "r"],
  nocturne: ["q", "e", "r"],
  olaf: ["q", "e"],
  rakan: ["q", "w", "r"],
  neeko: ["q", "e", "r"],
  orianna: ["q", "w", "e", "r"],
  quinn: ["q", "e", "r"],
  sona: ["q", "r"],
  soraka: ["q", "e"],
  vex: ["q", "w", "e", "r"],
};

// Abilities that deal no damage by themselves, with the reason the page shows instead of "coming soon".
export const noDamageAbilities: Record<PlayableChampionId, Partial<Record<AbilityKey, string>>> = {
  katarina: {
    w:
      "It only throws a dagger into the air and gives Katarina move speed. The damage comes later, from her " +
      "passive, when she picks the dagger up, and the site doesn't model daggers on the ground.",
  },
  akali: {
    w:
      "It only drops a shroud that makes Akali invisible and gives her energy and move speed. " +
      "Her passive's empowered attack isn't modelled either.",
  },
  yone: {
    e:
      "Soul Unbound deals no damage by itself. When it ends, it repeats part of the damage Yone dealt during " +
      "it, so its damage depends on a whole combo, and the site calculates one ability at a time.",
  },
  garen: {
    w: "Courage only reduces the damage Garen takes and gives him a shield. His passive (Perseverance) only heals him.",
  },
  lux: {
    w: "Prismatic Barrier only shields Lux and her allies. Her passive (Illumination) isn't modelled.",
  },
  caitlyn: {
    w:
      "Yordle Snap Trap deals no damage by itself: its damage comes from Caitlyn's passive (Headshot) on the " +
      "trapped enemy, and the site doesn't model her passive.",
  },
  veigar: {
    e: "Event Horizon only creates a cage that stuns enemies who touch its edge.",
  },
  ezreal: {},
  alistar: {
    r: "Unbreakable Will only cleanses Alistar and reduces the damage he takes.",
  },
  jarvaniv: {
    w: "Golden Aegis only slows nearby enemies and shields Jarvan IV.",
  },
  lissandra: {},
  nocturne: {
    w: "Shroud of Darkness only gives Nocturne attack speed and a spell shield.",
  },
  olaf: {
    w: "Tough It Out only gives Olaf attack speed and a shield.",
    r: "Ragnarok only gives Olaf armor, magic resist and attack damage, and makes him immune to crowd control.",
  },
  rakan: {
    e: "Battle Dance only shields an ally and dashes Rakan to them.",
  },
  // Neeko's W is "coming soon": its damage is on her empowered basic attack (tier 2).
  neeko: {},
  orianna: {},
  quinn: {
    w: "Heightened Senses only gives Quinn attack speed, move speed and sight. Her passive (Harrier) isn't modelled.",
  },
  sona: {
    w: "Aria of Perseverance only heals and shields Sona and an ally.",
    e: "Song of Celerity only gives Sona and her allies move speed.",
  },
  soraka: {
    w: "Astral Infusion only heals an ally.",
    r: "Wish only heals Soraka and her allies.",
  },
  vex: {},
};

// The champion's range type and how far from the dummy she stands (src/items/types.ts, Wielder).
export function rangeOf(champion: PlayableChampionId): { ranged: boolean; distance: number } {
  const range: ChampionKit["rangeType"] = playableChampions[champion].rangeType;
  return range.type === "ranged" ? { ranged: true, distance: range.attackRange } : { ranged: false, distance: 0 };
}

export function isDamageAbility(key: AbilityKey): key is DamageAbilityKey {
  return (damageAbilities as readonly string[]).includes(key);
}

// True if the site calculates this champion's ability.
export function isModelled(champion: PlayableChampionId, key: AbilityKey): key is DamageAbilityKey {
  return isDamageAbility(key) && modelledAbilities[champion].includes(key);
}
