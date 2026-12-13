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
