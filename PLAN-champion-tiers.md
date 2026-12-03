# Champion tiers: how hard each champion is to add

A first sort of all 173 champions (patch 26.23 list), to make adding champions faster.
**This is a first pass from memory of the kits. Check each champion against the wiki before adding it**
(`npm run new-champion -- <Name>` prints the wiki text). Kits change between patches, so a champion may move tiers.

## What the tiers mean
The tier is set by the champion's HARDEST damaging ability. The passive isn't counted
(we don't model Katarina's or Akali's passive either).

- **Tier 1: data only, no new code.** Every damaging ability fits today's `AbilitySpec`
  (`src/simulation/ability-spec.ts`): base damage by rank, AP / AD / bonus AD ratios, hits at set
  times, the on-hit / basic-damage flags, and the two modifiers we have (missing health, crit chance).
  Some need a **rule choice** (e.g. "Lillia's Q hits with the outer edge") but no code.
- **Tier 2: needs one shared new feature.** Something a plain "base + ratios" can't say: the champion's
  HP or armor, % of the dummy's health, stacks, charge time, distance... Each feature is written and tested
  once in `ability-spec.ts`, then unlocks a whole group of champions. That's why tier 2 is grouped by feature.
- **Tier 3: unique.** The kit needs its own code or a new page layout (forms, stolen ults, ammo
  systems, pets with their own AI, abilities that copy other abilities).

## Decisions (Eric, Dec 2, 2026)
- **Rule choices default to the best case**: sweet spot hit, fully charged, dummy isolated / marked / ablaze,
  every recast used as soon as the game allows. Same idea as Akali's recasts.
- **A champion can go live with some abilities "coming soon"** when only those need a tier-2 feature.

## Done
- **Dec 2, 2026:** Alistar, Jarvan IV, Lissandra, Neeko (W coming soon), Nocturne, Olaf, Orianna, Quinn, Rakan,
  Sona, Soraka, Vex. All 12 stayed tier 1 after reading the wiki. Decisions in NOTES.md ("Tier 1 champions").

## Tier 1 (about 40): data only
"Rule choice" = a decision Eric makes once for that champion; no code.

| Champion | Rule choice needed |
|---|---|
| Aatrox | Q: every cast hits the sweet spot? |
| Ahri | Q: count the throw AND the return (true damage) |
| Alistar | none |
| Aurora | Q return grows with missing health (existing modifier) |
| Bard | only Q damages; passive chimes not modelled |
| Brand | W: dummy is already ablaze (+25%)? R: one target, so one hit |
| Corki | R: normal missile, not the big one? |
| Diana | R: one target, so no bonus per extra champion |
| Graves | Q: throw + detonation |
| Irelia | W: fully charged? |
| Janna | Q: fully charged? |
| Jarvan IV | none |
| Karthus | Q: dummy isolated (double damage)? E: how long it's on |
| Kennen | W: dummy already marked? |
| Lee Sin | Q2 grows with missing health (existing modifier) |
| Lillia | Q: outer edge (true damage)? W: center hit (×3)? |
| Lissandra | none (wiki: R is plain damage) |
| Lulu | Q: both bolts hit? |
| Milio | only Q damages |
| Morgana | W grows with missing health (existing modifier) |
| Neeko | none |
| Nocturne | none |
| Olaf | none |
| Orianna | none |
| Quinn | none |
| Rakan | none |
| Renata Glasc | R deals no damage |
| Riven | Q: all 3 casts. R2 grows with missing health (existing modifier) |
| Seraphine | Q grows with missing health (existing modifier) |
| Sona | none |
| Soraka | none |
| Taliyah | Q: how many rocks hit one target |
| Teemo | R: one mushroom |
| Twisted Fate | W: which card (red / blue / gold)? |
| Vel'Koz | R: dummy "researched" (true damage)? |
| Vex | none |
| Xerath | Q: fully charged? R: all shots hit |
| Ziggs | E: how many mines hit one target |
| Zilean | Q: two bombs (double) or one? |

## Tier 2 (about 95): grouped by the shared feature
Features are sorted roughly from cheapest to most work. Many champions need two features, so they're
listed under each; they can be added once BOTH exist. "Q/E tier 1" notes show which abilities would
already work if Eric is OK with a champion going live with some abilities "coming soon".

### A. Champion HP ratios ("+ 10% bonus health")
Cheap: the engine already knows the champion's health and bonus health.
Braum, Cho'Gath, Dr. Mundo, Maokai, Ornn, Sejuani, Sett, Shen, Sion, Skarner, Tahm Kench,
Vladimir, Volibear, Zac, Rell, Gragas, Galio (also MR)

### B. % of the dummy's max / current health as damage
Cheap: each hit already knows the dummy's HP and max HP. Needs a part like "8% of target's max health".
Ambessa, Amumu, Camille, Dr. Mundo, Elise, Evelynn, Fiddlesticks, Fiora, Galio, Gwen, Kog'Maw,
Malzahar, Maokai, Poppy, Shen, Skarner, Trundle, Vayne, Vi, Volibear, Warwick, Xin Zhao, Yuumi, Kindred

### C. Armor / magic resist ratios
Needs the champion's armor and MR added to the attacker's stats first.
Malphite, Rammus, Taric, Poppy, K'Sante, Galio, Thresh

### D. "Below X% health" thresholds (executes, step bonuses)
Cheap with the Health % box we already have.
Evelynn (R), Kog'Maw (R), Pantheon (Q), Qiyana, Urgot (R), Ekko (W passive)

### E. Empowered basic attacks (turn Garen's hand-written Q into spec data)
An attack (basic damage, on-hit, can crit) + bonus ability damage. Unlocks a big group.
Blitzcrank (E), Darius (W), Draven (Q), Ekko (E), Gragas (W), Jax (W), Kassadin (W), Leona (Q),
Nami (E; Q/W/R tier 1), Nasus (Q), Nautilus (W), Renekton (W), Vayne (Q), Vi (E), Wukong (Q), Xin Zhao (Q), Camille (Q)

### F. Abilities that can crit (turn Yone's hand-written Q crit into spec data)
Yasuo (Q), Master Yi (Q), Talon (Q), Tryndamere, Jhin (4th shot / R last shot), Miss Fortune (R waves), Nilah (Q)

### G. A stacks box (turn Veigar's "Phenomenal Evil stacks" into a general feature)
Nasus (Q), Cho'Gath (R feast), Smolder (Q), Kindred (marks), Thresh (souls), Aurelion Sol (stardust),
Syndra (spheres for R), Darius (bleed stacks for R), Twitch (E), Kalista (E spears), Tristana (E),
Kassadin (R recasts), Xayah (feathers), Hecarim (Q), Mel (Overwhelm), Senna is NOT here (tier 3)

### H. Hit count from attack speed (turn Garen's E rule into spec data)
Akshan (E), Azir (W soldiers), Bel'Veth (E), Briar (W), Lucian (R shots; scales with crit chance), Sivir (W),
Ashe (Q flurry)

### I. Charge time / distance box
Charge could also just be "fully charged" (a tier-1 rule choice); distance needs a box.
Jinx (R distance), Zoe (Q distance), Hecarim (E distance), Sion (Q charge, R distance), Fizz (R distance),
Nunu & Willump (W, R), Varus (Q), Vi (Q), Gragas (Q), Pantheon (Q)

### J. Level-scaled base damage ("50 + 5 per level" instead of by rank)
Cassiopeia (E), Mordekaiser (Q)

### K. Mana ratio
Ryze, Kassadin (R)

### L. Pets / summons that attack on their own
Annie (R Tibbers; Q/W tier 1), Ivern (R Daisy; Q/E tier 1), Heimerdinger (turrets), Zyra (plants),
Naafiri (packmates), Malzahar (voidlings)

### Other tier 2 (one-off rules, still probably modifiers)
Akshan (R bullets + missing health), Anivia (R grows over time; Q/E tier 1), Bel'Veth (R true damage),
Cassiopeia (E bonus vs poisoned), Kai'Sa (evolved Q/W need stat thresholds), Kha'Zix (isolation + evolutions),
Karma (R empowers the next ability), Rumble (overheat), Samira (style grades), Singed (poison trail),
Swain (R drain + Demonflare), Twitch, Viktor (Q bolt + empowered attack), Gangplank (Q crit; barrels are tier 3)

## Tier 3 (about 30): unique
Aphelios (5 guns), Viego (possession), Kayn (forms), Senna (souls + ammo), Sylas (stolen ults), Hwei (9 spells),
Jayce, Nidalee, Elise, Gnar, Shyvana, Kled, Rek'Sai, Udyr (forms / stances), LeBlanc (R copies abilities),
Zed (shadows copy abilities; R repeats damage), Kayle (evolves by level), Illaoi (tentacles),
Yorick (ghouls + Maiden), Gangplank (barrels), Zeri (Q is her attack), Rengar (Ferocity empowers),
Renekton (Fury empowers), Pyke (R execute by level, HP turned into AD), Shaco (boxes + clone),
Mel (W reflects), Yone's E and Akali's passive style "repeat damage" abilities

## Not sorted yet (read the wiki first)
Locke, Yunara, Zaahen: newer champions; their kits need a proper read before sorting.

## Suggested order
1. Tier 1, in batches of ~5 (one test block each, copied from `tests/ranged-champions.test.ts`).
2. Tier 2 features A, B, D (all cheap, ~45 champions between them), then E and G (each turns existing
   hand-written code into data, so they also simplify Garen, Yone and Veigar).
3. Tier 3 one at a time, each with its own plan.
