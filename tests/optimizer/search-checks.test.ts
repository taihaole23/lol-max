// The checks that the faster searches give the right answer. In their own file so they run
// in parallel with search.test.ts. The slowest checks are in search.slow.test.ts.
// They run for `engineCases` (the champions that each test different engine code, see helpers.ts);
// search.slow.test.ts runs the filter check for every other champion too.
import { test, expect } from "vitest";
import { beamSearch, everyBuildSearch } from "../../src/optimizer/search.ts";
import { engineCases, enemyTypes, presetInput, summary } from "./helpers.ts";

test("filter test: Early and Mid give the same top 5 with and without the filter (every champion's Q, E and R)", () => {
  for (const { champion, ability } of engineCases) {
    for (const stage of ["early", "mid"] as const) {
      for (const enemyType of enemyTypes) {
        const input = presetInput(enemyType, stage, "tier2", ability, champion);
        expect(summary(everyBuildSearch({ ...input, useFilter: false }))).toEqual(summary(everyBuildSearch(input)));
      }
    }
  }
}, 240_000);

test("filter test: Late gives the same top 5 with and without the filter (each champion's R)", () => {
  for (const { champion, ability } of engineCases.filter((c) => c.ability === "r")) {
    for (const enemyType of enemyTypes) {
      const input = presetInput(enemyType, "late", "tier2", ability, champion);
      expect(summary(beamSearch({ ...input, useFilter: false }, 300))).toEqual(summary(beamSearch(input, 300)));
    }
  }
}, 120_000);

test("the beam finds the true top 5 on Mid (every build is quick to check there; every champion's Q, E and R)", () => {
  for (const { champion, ability } of engineCases) {
    for (const enemyType of enemyTypes) {
      const input = presetInput(enemyType, "mid", "tier2", ability, champion);
      expect(summary(beamSearch(input, 300))).toEqual(summary(everyBuildSearch(input)));
    }
  }
}, 240_000);
