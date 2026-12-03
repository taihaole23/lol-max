// The router's address reading and the champion search's matching (no browser needed).
import { test, expect } from "vitest";
import { isPlayableChampion, playableChampions } from "../../src/data/playable-champions.ts";
import { matchChampions } from "../../src/ui/champion-search.ts";
import { parseRoute, paths } from "../../src/ui/router.ts";

test("addresses → pages", () => {
  expect(parseRoute("/")).toEqual({ page: "home" });
  expect(parseRoute("/about")).toEqual({ page: "about" });
  expect(parseRoute("/katarina")).toEqual({ page: "champion", slug: "katarina", ability: null });
  expect(parseRoute("/katarina/r")).toEqual({ page: "champion", slug: "katarina", ability: "r" });
  expect(parseRoute("/Katarina/R/")).toEqual({ page: "champion", slug: "katarina", ability: "r" }); // case and trailing /
  expect(parseRoute("/ahri")).toEqual({ page: "champion", slug: "ahri", ability: null }); // any real champion
  expect(parseRoute("/notachampion")).toEqual({ page: "notFound" });
  expect(parseRoute("/katarina/x")).toEqual({ page: "notFound" });
  expect(parseRoute("/katarina/r/extra")).toEqual({ page: "notFound" });
});

test("paths and parseRoute agree", () => {
  expect(parseRoute(paths.champion("katarina", "q"))).toEqual({ page: "champion", slug: "katarina", ability: "q" });
  expect(parseRoute(paths.about)).toEqual({ page: "about" });
});

test("search: empty shows every champion, the playable ones first (A to Z)", () => {
  const all = matchChampions("");
  expect(all.length).toBeGreaterThan(150);
  const playableByName = Object.values(playableChampions).map((c) => c.name).sort((a, b) => a.localeCompare(b));
  const count = playableByName.length;
  expect(all.slice(0, count).map((c) => c.name)).toEqual(playableByName);
  expect(all.slice(0, 3).map((c) => c.slug)).toEqual(["akali", "alistar", "caitlyn"]);
});

test("search narrows as you type, ignoring case and punctuation", () => {
  expect(matchChampions("kata").map((c) => c.slug)).toEqual(["katarina"]);
  expect(matchChampions("kaisa").map((c) => c.name)).toContain("Kai'Sa");
  expect(matchChampions("KAI'S").map((c) => c.name)).toContain("Kai'Sa");
  expect(matchChampions("zzzz")).toEqual([]);
});

test("search: playable champions first, then names that start with the text before names that only contain it", () => {
  const all = matchChampions("ka");
  // Akali and Rakan only CONTAIN "ka", but they're playable, so they come right after Katarina.
  expect(all.slice(0, 3).map((c) => c.slug)).toEqual(["katarina", "akali", "rakan"]);
  const names = all.filter((c) => !isPlayableChampion(c.slug)).map((c) => c.name);
  const firstContainsOnly = names.findIndex((n) => !n.toLowerCase().startsWith("ka"));
  const lastStartsWith = names.map((n) => n.toLowerCase().startsWith("ka")).lastIndexOf(true);
  expect(firstContainsOnly === -1 || lastStartsWith < firstContainsOnly).toBe(true);
});
