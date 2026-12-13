# SALTWARD — the sluice floods one row every round, so plan around the water. 72 unit forms (12 classes × 6 sigils), 48 abilities, 84 foes, 24 missions, 10 terrain kinds

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/didinska21/saltward-0012/rank.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/didinska21/saltward-0012/reward.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)

A complete turn-based tactics game on the salt pans. Your squad of six holds
evaporation terraces against brine-born foes across 24 missions in 6 pans.
Every round the sluice floods one row of the grid — units caught there take
damage, move slower, and stand in brine that conducts chain lightning from
foe to foe. The next flood row is always previewed, so positioning is a plan
against the water, not just against the enemy.

## Play

Open `game/index.html` in a desktop browser (static files, no network), or
serve the folder: `python3 -m http.server --directory game`.

- Click a unit, click a blue tile to move, click a red-framed foe to strike.
- Keys 1–4 pick an ability; hover a foe for the full damage preview
  (hit %, damage, cover reason, chain targets, kill marker).
- WASD/arrows move the cursor, Enter confirms, Tab cycles units,
  Space ends the turn, H shows help, R restarts, N takes the next mission.

## The flood rule

At the start of every round the sluice floods one row: units standing there
take 2 damage and move slower, and the whole row counts as brine — chain
lightning (Brine Bolt, Storm Sluice) arcs through wet foes within 2 tiles of
each other. The next flood row is dashed cyan all round, so a good turn ends
with the squad dry, the foes wet, and the chain already aimed.

## Content (all generated in `game/src/data.js`)

- **72 unit forms** — 12 classes (Harpooner, Brinecaller, Saltwarden,
  Sluicehand, Crystalier, Reedrunner, Kilnkeeper, Tidewatcher, Panwright,
  Gullcaller, Chainwright, Sunbaker) × 6 sigils that bend HP/damage/move/speed.
- **48 abilities** — 4 per class: strikes, brine chains, AoE bursts, pushes
  into the flood, stuns, marks, heals, shields, flood calls.
- **84 foes** — 14 families (Brine Imp … Flood Herald, Mother of Sluices)
  × 6 variants, with visible intent (⚔ damage) over every enemy.
- **24 missions** — 6 pans × 4 stages, ending at the Mother of Sluices.
- **10 terrain kinds** — salt flat, brine pool, crystal, sluice, rock,
  reedbed, kiln vent, shade sail, cracked salt, deep channel; cover, move
  cost, conduction, burns and heals all read from the tile you stand on.

Enemy AI moves to range, prefers low-HP targets and cover, and avoids ending
its turn in the flood row. Misses report why ("MISS · Reedbed cover −2").

## Structure

- `game/src/data.js` — classes, sigils, foes, terrain, mission generator
- `game/src/engine.js` — state, pathfinding, preview, combat, flood, AI
- `game/src/render.js` — board, silhouettes, overlays, HUD, turn order
- `game/src/main.js` — loop, turn flow, campaign progression
- `game/src/input.js` / `audio.js` / `shots.js` — picking, bleeps, staged shots
- `main.ts` — hand-in: copies `game/` + `screenshots/` to `/output` and
  writes `dossier.json` via the vendored make.fun library (deterministic)

MIT licensed. Built for the make.fun
[best turn-based tactics game bounty](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).
