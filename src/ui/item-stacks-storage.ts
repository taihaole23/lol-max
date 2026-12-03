// The user's item stacks (Mejai's, Heartsteel...) are remembered in this browser (Eric), like the
// light / dark choice in theme.ts: close the page, come back, and Mejai's still has its 25 stacks.
//
// localStorage keeps text only, so the stacks are saved as JSON ({"Mejai's Soulstealer": 25}).
// It can be missing or blocked (private windows), and the saved text could be anything (an old
// version, a hand edit), so loading checks every entry and drops what doesn't make sense.
import { clampStacks, stackingItem, type ItemStacks } from "../items/item-stacks.ts";

const storageKey = "lol-max-item-stacks";

export function loadItemStacks(): ItemStacks {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    if (typeof saved !== "object" || saved === null) return {};
    const stacks: ItemStacks = {};
    for (const [name, value] of Object.entries(saved)) {
      const item = stackingItem(name);
      // Saved for the bigger of the melee / ranged maximums (see setItemStacks in state.ts).
      if (item && typeof value === "number") stacks[name] = Math.max(clampStacks(item, value, false), clampStacks(item, value, true));
    }
    return stacks;
  } catch {
    return {};
  }
}

export function saveItemStacks(stacks: ItemStacks): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(stacks));
  } catch {
    // Not remembered; fine.
  }
}
