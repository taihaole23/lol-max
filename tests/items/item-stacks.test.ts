// Items with a stacks box (src/items/item-stacks.ts): what a stack gives, the limits, and that the
// stacks reach the stats, the damage and the search.
import { test, expect } from "vitest";
import { getItem } from "../../src/data/items.ts";
import { clampStacks, stackedStats, stackingItem, stackingItems } from "../../src/items/item-stacks.ts";
import { noConstraints } from "../../src/optimizer/constraints.ts";
import { findTopBuilds } from "../../src/optimizer/search.ts";
import { simulateBuild } from "../../src/simulation/simulate-build.ts";
import { championStats } from "../../src/stats/champion-stats.ts";
import { presetInput } from "../optimizer/helpers.ts";

const items = (...names: string[]) => names.map(getItem);

test("every stacking item exists in the item snapshot", () => {
  for (const s of stackingItems) expect(() => getItem(s.name), s.name).not.toThrow();
});

test("defaults (Eric): Rod of Ages and Yun Tal start full, the others at 0", () => {
  const defaults = Object.fromEntries(stackingItems.map((s) => [s.name, s.defaultStacks(false)]));
  expect(defaults).toEqual({ "Rod of Ages": 10, "Mejai's Soulstealer": 0, Heartsteel: 0, Hubris: 0, "Yun Tal Wildarrows": 63 });
  expect(stackingItem("Yun Tal Wildarrows")!.defaultStacks(true)).toBe(125);
  // No numbers typed = the defaults.
  const build = items("Mejai's Soulstealer", "Heartsteel", "Hubris", "Yun Tal Wildarrows");
  expect(championStats("katarina", 18, build, "r", 0, { "Mejai's Soulstealer": 0, "Yun Tal Wildarrows": 63 })).toEqual(championStats("katarina", 18, build));
});

test("0 stacks on every item adds nothing", () => {
  const zeros = Object.fromEntries(stackingItems.map((s) => [s.name, 0]));
  expect(stackedStats(stackingItems.map((s) => s.name), zeros, false)).toEqual({ ap: 0, health: 0, bonusAd: 0, critChance: 0, percentMoveSpeed: 0, extraLevels: 0 });
});

test("Rod of Ages: 10 health and 3 AP per stack; the extra level only at 10 stacks", () => {
  expect(stackedStats(["Rod of Ages"], { "Rod of Ages": 5 }, false)).toMatchObject({ health: 50, ap: 15, extraLevels: 0 });
  expect(stackedStats(["Rod of Ages"], {}, false)).toMatchObject({ health: 100, ap: 30, extraLevels: 1 });
  // 5 stacks: no extra level, so her base stats stay level 6's.
  const five = championStats("katarina", 6, items("Rod of Ages"), "r", 0, { "Rod of Ages": 5 });
  expect(five.health).toBeCloseTo(championStats("katarina", 6, []).health + 350 + 50);
  expect(five.ap).toBeCloseTo(45 + 15);
});

test("stacks only count when the item is in the build", () => {
  const stacks = { "Mejai's Soulstealer": 25 };
  expect(championStats("katarina", 18, items("Rabadon's Deathcap"), "r", 0, stacks)).toEqual(
    championStats("katarina", 18, items("Rabadon's Deathcap")),
  );
});

test("Mejai's: +5 AP per stack, up to 25; 10% move speed from 10 stacks", () => {
  const mejais = stackingItem("Mejai's Soulstealer")!;
  expect(stackedStats([mejais.name], { [mejais.name]: 9 }, false)).toMatchObject({ ap: 45, percentMoveSpeed: 0 });
  expect(stackedStats([mejais.name], { [mejais.name]: 10 }, false)).toMatchObject({ ap: 50, percentMoveSpeed: 0.1 });
  expect(stackedStats([mejais.name], { [mejais.name]: 40 }, false).ap).toBe(125); // capped at 25 stacks
});

test("Mejai's stacks are AP, so Rabadon's multiplies them (+30%)", () => {
  const build = items("Mejai's Soulstealer", "Rabadon's Deathcap");
  const without = championStats("katarina", 18, build).ap;
  const with25 = championStats("katarina", 18, build, "r", 0, { "Mejai's Soulstealer": 25 }).ap;
  expect(with25 - without).toBeCloseTo(125 * 1.3);
});

test("Heartsteel: the box is bonus health, and Riftmaker turns it into AP like any health", () => {
  const plain = championStats("katarina", 18, items("Heartsteel"));
  const stacked = championStats("katarina", 18, items("Heartsteel"), "r", 0, { Heartsteel: 300 });
  expect(stacked.health - plain.health).toBeCloseTo(300);
  const rift = items("Heartsteel", "Riftmaker");
  const riftGain = championStats("katarina", 18, rift, "r", 0, { Heartsteel: 300 }).ap - championStats("katarina", 18, rift).ap;
  expect(riftGain).toBeGreaterThan(0);
});

test("Hubris: nothing at 0 stacks; 15 + 3 per stack AD melee, 10 + 2 ranged (Eric: active from 1 stack)", () => {
  expect(stackedStats(["Hubris"], { Hubris: 0 }, false).bonusAd).toBe(0);
  expect(stackedStats(["Hubris"], { Hubris: 1 }, false).bonusAd).toBe(18);
  expect(stackedStats(["Hubris"], { Hubris: 10 }, false).bonusAd).toBe(45);
  expect(stackedStats(["Hubris"], { Hubris: 10 }, true).bonusAd).toBe(30);
  const katarinaGain = championStats("katarina", 18, items("Hubris"), "r", 0, { Hubris: 10 }).bonusAd - championStats("katarina", 18, items("Hubris")).bonusAd;
  expect(katarinaGain).toBeCloseTo(45);
});

test("Yun Tal: 0.4% crit per stack melee (63 max), 0.2% ranged (125 max), never above 25%", () => {
  const yunTal = stackingItem("Yun Tal Wildarrows")!;
  expect(stackedStats([yunTal.name], { [yunTal.name]: 10 }, false).critChance).toBeCloseTo(0.04);
  expect(stackedStats([yunTal.name], { [yunTal.name]: 10 }, true).critChance).toBeCloseTo(0.02);
  expect(stackedStats([yunTal.name], { [yunTal.name]: 63 }, false).critChance).toBeCloseTo(0.25);
  expect(stackedStats([yunTal.name], { [yunTal.name]: 125 }, true).critChance).toBeCloseTo(0.25);
  // A melee champion with 125 saved (typed on a ranged one) gets 63's worth, not more.
  expect(stackedStats([yunTal.name], { [yunTal.name]: 125 }, false).critChance).toBeCloseTo(0.25);
  expect(clampStacks(yunTal, 125, false)).toBe(63);
  expect(clampStacks(yunTal, 125, true)).toBe(125);
});

test("Yone's passive doubles Yun Tal's stacked crit chance, like item crit", () => {
  const plain = championStats("yone", 18, items("Yun Tal Wildarrows"), "q", 0, { "Yun Tal Wildarrows": 0 }).critChance;
  const stacked = championStats("yone", 18, items("Yun Tal Wildarrows"), "q", 0, { "Yun Tal Wildarrows": 63 }).critChance;
  expect(stacked - plain).toBeCloseTo(0.5); // 25% × 2
});

test("the box is a whole number from 0 up", () => {
  const heartsteel = stackingItem("Heartsteel")!;
  expect(clampStacks(heartsteel, -5, false)).toBe(0);
  expect(clampStacks(heartsteel, 12.6, false)).toBe(13);
  expect(clampStacks(heartsteel, 5000, false)).toBe(5000); // no limit
  expect(clampStacks(heartsteel, Number.NaN, false)).toBe(0);
});

test("stacks raise the damage of an ability that uses the stat (Mejai's AP → Katarina's R)", () => {
  const target = { hp: 3000, bonusHp: 0, baseArmor: 100, bonusArmor: 0, baseMagicResist: 100, bonusMagicResist: 0 };
  const total = (stacks: number) =>
    simulateBuild("katarina", 18, items("Mejai's Soulstealer"), target, 3, "r", 0, { "Mejai's Soulstealer": stacks }).events.reduce((sum, e) => sum + e.amount, 0);
  expect(total(25)).toBeGreaterThan(total(0));
});

test("the search uses the stacks: with 25 stacks, a locked-in Mejai's build deals more", () => {
  const input = presetInput("squishy", "mid", "tier2", "r", "katarina");
  const locked = { ...noConstraints, required: ["Mejai's Soulstealer"] };
  const best = (itemStacks: Record<string, number>) => findTopBuilds({ ...input, constraints: locked, itemStacks })[0].damage;
  expect(best({ "Mejai's Soulstealer": 25 })).toBeGreaterThan(best({}));
}, 60_000);
