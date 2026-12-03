# Project: League of Legends ability-damage build optimizer

## What this is
A public website that answers one question: **which build makes a given ability deal the most damage?**
Example: does AD, AP, or on-hit hybrid Katarina get the biggest Death Lotus (R)?
It's for fun ("dopamine maxing"), but the math must be correct. A wrong number kills the site's credibility.

The step-by-step plan for version 1 is in `PLAN.md`. Decisions and their reasons are in `NOTES.md`.

## Version 1 scope (do not expand without asking)
- Katarina's **R (Death Lotus)**, **Q (Bouncing Blade)** and **E (Shunpo)** (Eric added Q / W / E, Nov 2026).
  - **W (Preparation)** deals no damage by itself, so its page says "deals no damage" (Eric's choice). Daggers on the ground (her passive) aren't modelled.
  - Q and E are one hit on the dummy. Item effects the hit starts count "for as long as items need" (Eric), cut off 3 s after the hit (the longest burn; Sunfire's aura keeps itself going forever, so it needs a cut-off). Show this rule on the site.
  - Ranks follow the game's rules: basic abilities reach rank 1-5 at levels 1/3/5/7/9, R at 6/11/16, and all ranks add up to at most the level. Presets and level changes use Katarina's usual skill order (R whenever possible, then max Q, then E, then W), so Early never maxes W (Eric).
- **Akali's Q, E and R** (Eric, Nov 2026). W (Twilight Shroud) "deals no damage"; her passive (Assassin's Mark) isn't modelled.
  - She recasts as soon as the game allows: E1 + E2 both land at 0 s; R1 at 0 s, R2 at 2.5 s (the wiki's static cooldown). The E page counts E1 + E2, the R page R1 + R2.
  - R1 is magic (Eric). R2 is boosted by +2.86% per 1% of the dummy's missing health, up to +200% at 70% missing (wiki table), using the dummy's HP at the moment R2 hits.
  - Skill order: R whenever possible, then max Q, then E, then W.
  - Item effects count until 3 s after her last hit (Q and E: 3 s, R: 5.5 s), the one-hit rule. Show this on the site.
- **Yone's Q, W and R** (Eric, Nov 2026). E (Soul Unbound) "deals no damage by itself" (it repeats damage dealt during it, so it needs a combo).
  - Q, W and R are one hit each; item effects count until 3 s after it (the one-hit rule).
  - Q can crit. The big total and every build card show two numbers, "no crit / crit", with the crit one in red (Eric: no average up there). At 100% crit chance only the crit number is shown, and at 0% only the no-crit number (it can never crit) (Eric). The ranking and the breakdowns use the peak: the crit whenever crit chance is above 0%, otherwise the no-crit damage (Eric, replaced the average).
  - His passive: item crit chance × 2 (max 100%), 0.5 bonus AD per 1% over 100%, crits deal 95%. Base crit damage is 200% (wiki, since V26.01).
  - Q is basic damage on its target (applies on-hit, on-attack and Spellblade at 100%), so items that need ability damage don't trigger from it. R applies no on-hit (Eric).
  - Skill order: R whenever possible, then max Q, then W, then E (Eric).
- **Garen's Q, E and R** (Eric, Nov 2026). W (Courage) "deals no damage".
  - Q is an empowered basic attack: the attack (basic damage, on-hit / on-attack / Spellblade at 100%, can crit: "no crit / crit" like Yone's Q) + the bonus (ability damage, never crits).
  - E: 7 spins + 1 per 25% bonus attack speed, over 3 s; item effects count until 3 s after the last spin. Crits are counted at their AVERAGE (Eric), so E shows one number.
  - R grows with the dummy's missing health, set by the dummy's "Health %" box (below).
  - Skill order: R whenever possible, then max E, then Q, then W.
- **Ranged champions: Lux (Q, E, R), Caitlyn (Q, E, R), Veigar (Q, W, R), Ezreal (Q, W, E, R)** (Eric, Nov 2026; plan and decisions in `PLAN-ranged-champions.md`).
  - They stand at their attack range (edge to edge); melee champions stand next to the dummy. Items use their ranged numbers, auras only count if the dummy is inside them, and Runaan's Hurricane is for ranged champions only. Show this on the site.
  - Lux's W, Caitlyn's W and Veigar's E "deal no damage". Ezreal's W: the orb, then a 0-damage attack with no on-hit detonates it.
  - Veigar: a "Phenomenal Evil stacks" box (1 AP each). Stage presets: Early 50, Mid 125, Late 200, Full 300. Editable.
  - Their abilities are data (`specs` in each data file, read by `src/simulation/ability-spec.ts`). New champions should be data too when they fit; NOTES.md has the "Adding a champion" checklist and `scripts/new-champion.mjs` writes the draft.
- **Tier 1 champions, data only** (Eric, Dec 2026; list and tiers in `PLAN-champion-tiers.md`): Alistar (Q, W, E), Jarvan IV (Q, E, R), Lissandra (Q, W, E, R), Nocturne (Q, E, R), Olaf (Q, E), Rakan (Q, W, R), Neeko (Q, E, R; W coming soon), Orianna (Q, W, E, R), Quinn (Q, E, R = Skystrike), Sona (Q, R), Soraka (Q, E), Vex (Q, W, E, R).
  - Rule choices default to the best case. An ability's own armor reduction counts only if it raises that ability's damage (Eric).
- For R: "Damage" = total damage dealt to ONE target dummy during ONE full ult channel (all daggers hit),
  including on-hit / on-attack effects and item effects triggered during the channel.
  Effects that deal damage AFTER the channel ends (burns, DoTs) are counted only for the part inside the channel window. Show this rule on the site.
- Overkill rule: the dummy never dies. It stays at 1 HP and the remaining hits still count in full. Show this rule on the site.
- Optimizer: return the **top 5 builds** ranked by damage for the chosen game stage.
  - Early and Mid try every legal combination of items.
  - Late and Full use a **beam search** (Eric, Step 6): every legal combination would take ~30 s (Late) and ~4.5 hours (Full).
    - The beam builds one item at a time, keeping the best 300 partial builds at each size.
    - A slow test checks that Late's beam top 5 equals the every-combination top 5 for each enemy type.
    - A slow test checks that Full's top 5 is the same with a beam of 300 and of 5,000.
- Under the top 5 (Eric, after the redesign): the best build for each stat (AP, AD, attack speed), meaning the best build where every legendary gives that stat. Locked items stay, and boots can be anything.
- Minimum stats (Eric, Nov 2026): optional boxes for HP, armor, MR, AD, AP, attack speed, crit chance, ability haste and move speed. Only builds that reach every minimum are shown (top 5 and best-per-stat). Stats are TOTALS, as in the in-game stat panel. Show this rule on the site.
- Maximize (Eric, Nov 2026): a Max toggle per stat, several at once. Builds are ranked by those stats instead of damage, damage breaks ties. Several stats are "balanced": each as a share of its peak (the most any build reaches with the same conditions); the weakest share is the score.
- Each build shows these breakdowns:
  - By source: base, AP ratio, AD ratio, on-hit at the R rank's effectiveness, and each item passive.
  - Each item's marginal damage: damage with the item minus damage without it. The leftover is shown as an "item interactions" line.
  - By damage type: magic, physical and true.
  - Ability vs. item effects.
- Item pool: completed legendary items only. No duplicates, and at most one item from each item group (the wiki's "Limitations", e.g. Void Staff + Terminus are both Blight). Items that only share a passive name can be combined, as in the real shop; the passive counts once.
- Rules for item passives (show them on the site):
  - Item actives don't count.
  - Combat starts when R is cast. Melee champions stand right next to the dummy; ranged ones at their attack range.
  - Stacks that fill up on their own (Energized, Dead Man's Plate) are full at R cast. Stacks earned by fighting (in-combat stacks) start at 0 and may build up during the ult. Permanent item stacks (Mejai's, Hubris...) come from the stacks box below.
- Item stacks (Eric, Dec 2026): Rod of Ages, Mejai's, Heartsteel (bonus health), Hubris and Yun Tal have a stacks box in the item picker. Rod of Ages and Yun Tal start at max stacks, the others at 0 (Eric). The number is kept per item (every build, the optimizer's too) and saved in the browser. Hubris counts as active from 1 stack. Show this rule on the site.
- Boots:
  - A toggle turns boots on or off. When on, the optimizer chooses tier-2 boots in their own slot. A build never has more than 6 slots.
  - A "mid quest completed" toggle, which needs boots on, switches the choice to tier-3 boots.
  - The extra boots slot from the bot-lane role quest is ignored.
- Every input is editable (Eric, Step 7). A stage is a preset that fills in Katarina's level, R rank and item count, and the dummy's level and items.
  - Every rank must be legal for the level (R 6-10: rank 1, 11-15: up to 2, 16+: up to 3; Q/W/E rank n needs level 2n−1; total ≤ level).
  - Item slots: 1 to 6 legendaries with boots off, 1 to 5 with boots on.
- The page shows a champion picker (playable: Katarina, Akali, Yone, Garen, Lux, Caitlyn, Veigar, Ezreal, and the tier 1 champions above) and the champion's 4 abilities with rank boxes. Modelled abilities work; the others say "deals no damage" or "coming soon".
- Preset game stages:

  | Stage | Level | Items with boots on | Items with boots off |
  |---|---|---|---|
  | Early | 6 | 1 + boots | 1 |
  | Mid | 11 | 2 + boots | 2 |
  | Late | 16 | 3 + boots | 3 |
  | Full | 18 | 5 + boots | 6 |

- Target dummy = a champion + a level (starts at the stage's level, editable) + a list of items.
  - Its HP / armor / MR = the champion's stats at that level + the items' stats added up.
  - The user picks an enemy type, and the site names the champion: squishy = Nami, bruiser = Illaoi, tank = Sion. The code must make adding more champions a data-only change.
  - Only the champion's base stats and the items' plain HP / armor / MR are used. Champion abilities and item passives are ignored.
  - A "Use recommended items" checkbox, on by default, gives the dummy a recommended item list for its champion and stage. Unchecked, the user picks the dummy's items from the legendary list, up to the stage's slot count.
  - Users can still type in the dummy's HP / armor / MR. Typing a number overrides the calculated value.
  - A "Health %" box (Eric, Nov 2026; starts at 100) sets the dummy's health when the cast starts, for every ability of every champion: missing-health damage (Garen's R, Akali's R2) and item effects that read the dummy's health (Shadowflame, Kraken, BotRK) all see it. Show this rule on the site.
- Item filter, used to speed up the search:
  - An item is removed only if no code anywhere reads any of its stats. Riftmaker turns HP into AP, so every item that gives HP stays in.
  - Removed items are listed on the site.
  - A test checks that Early, Mid and Late give the same top 5 builds with and without the filter.
- Runes: NOT in version 1. Planned for version 2.
- Any champion as the dummy: NOT in version 1. Planned for version 2.
- Out of scope: match data, Riot API, accounts, tier lists, anything like u.gg.

## Open decisions (ask Eric before assuming)
- None right now.

## Team
- Built by **Eric Zhong**, a beginner. Public GitHub repo on Eric's account; Eric commits directly to `main` for now.
- Keep NOTES.md good enough that a new contributor could onboard from it.

## Hosting (decided)
- Vercel, in Eric's Vercel account (which already has the domain), connected to the GitHub repo; auto-deploys on push to `main`.
- Domain: **lol.ericzhong.ca** (subdomain of Eric's domain). The site is NOT served under a path like /lol, so no base-path config is needed.

## Data rules
- Ability data comes from the League of Legends Wiki (wiki.leagueoflegends.com), or from the Meraki lolstaticdata project, which is sourced from the wiki.
- Riot's Data Dragon is fine for item and rune lists, but its ability numbers are unreliable.
- Item base stats are loaded from a saved snapshot of Data Dragon's data (`scripts/update-items.mjs`) and are never typed in by hand. Only item passives are hand-coded.
  - Stats are read from each item's description text, because Data Dragon's `stats` field leaves out penetration and lethality.
  - Meraki is NOT used for items or champion stats: its data was out of date (see NOTES.md).
  - `tests/items-wiki-check.test.ts` compares a few items with the wiki, as an independent check on Data Dragon.
- Every game number lives in a data file with a source link and the patch it's from. No magic numbers inside formulas.
- Known: Death Lotus on-hit/on-attack effectiveness is 25 / 30 / 35% by R rank (not 33%).
- Each item passive that matters is hand-coded and has its own test.
- NOTES.md keeps a checklist of every legendary item, each marked "modelled", "to model", "checked, irrelevant" or "not checked yet". A test checks every item is listed.

## Correctness
- Unit tests for every formula.
- Validation: compare the calculator against real numbers measured in the in-game Practice Tool for a few builds.
  - Use a "neutral" rune page that can't add damage to R.
  - Record the measurements in a test file with the patch number.

## Tech
- Static site, no backend, no secrets. Everything runs in the browser.
- Keep the stack small and beginner-readable: Vite + plain TypeScript, no framework. Confirm before adding any dependency.
- The optimizer runs in a Web Worker so the page doesn't freeze.
- Pages (decided in the redesign after Step 8): home with a big champion search, `/<champion>/<ability>` pages, and `/about` for the rules and sources. Real web addresses: `vercel.json` sends every address to `index.html`.
- Dark theme by default, with a light toggle. Icons (champions, abilities, items) are saved copies made by `scripts/update-icons.mjs`; the site never loads anything from Riot while running.
- Adding a champion must stay data-only for the pages: the search, the champion page and the icons all come from data.
- Every champion has a full page shell (splash, portrait, 4 abilities with names and rank boxes from Data Dragon), with every ability "coming soon" until it's modelled.
- Hosted from a public GitHub repo with auto-deploy on push; custom domain.

## How to work with Eric (important)
Eric is learning. He wants to understand every line, not just get a working site.
- Work in small steps. One feature at a time.
- Before writing code for a new feature, explain the plan in plain language and wait for approval.
- After each change, explain what changed and why, in plain language. Define any new term the first time it appears.
- For small pieces (under ~20 lines), offer hints first so he can try writing them himself.
- Never commit secrets. Keep `.gitignore` up to date.
- He commits through GitHub Desktop himself. Do not commit or push unless asked.
- Keep `NOTES.md` updated with decisions ("chose X over Y because...") and bugs ("bug / cause / fix").
