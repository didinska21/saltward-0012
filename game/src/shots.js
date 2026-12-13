// SALTWARD staged screenshots: real game state, posed mid-battle for the dossier.
// ?shot=cover|pan|aoe|boss — deterministic, no editing, same code path as play.
import { newMission, alive, computeIntents } from './engine.js';

function place(s, side, i, x, y, hpFrac = 1) {
  const u = alive(s, side)[i]; if (!u) return null;
  u.x = x; u.y = y; u.hp = Math.max(1, Math.round(u.maxHp * hpFrac)); return u;
}

export function stagedShot(name) {
  if (name === 'pan') {
    const s = newMission(1, 11);
    s.round = 2; s.floodRow = 5; s.nextFloodRow = 1;
    place(s, 'player', 0, 2, 2); place(s, 'player', 1, 3, 3, 0.85);
    place(s, 'player', 2, 2, 4); place(s, 'player', 3, 4, 5, 0.7);
    place(s, 'player', 4, 5, 2); place(s, 'player', 5, 1, 6);
    place(s, 'enemy', 0, 6, 2, 0.8); place(s, 'enemy', 1, 7, 4);
    place(s, 'enemy', 2, 8, 3, 0.6); place(s, 'enemy', 3, 7, 6);
    place(s, 'enemy', 4, 9, 5, 0.9); place(s, 'enemy', 5, 8, 1);
    s.selectedId = alive(s, 'player')[4].id; s.cursor = { x: 6, y: 2 };
    s.mode = 'move'; s.log = ['Reedrunner slips through the reedbed cover',
      'Next flood: row 2 — clear the terrace!', s.mission.objective];
    computeIntents(s); return s;
  }
  if (name === 'aoe') {
    const s = newMission(9, 23);
    s.round = 4; s.floodRow = 3; s.nextFloodRow = 6;
    place(s, 'player', 0, 3, 4, 0.8); place(s, 'player', 1, 4, 3);
    place(s, 'player', 2, 3, 2, 0.65); place(s, 'player', 3, 2, 5);
    place(s, 'player', 4, 5, 6, 0.9); place(s, 'player', 5, 2, 1);
    place(s, 'enemy', 0, 6, 3, 0.75); place(s, 'enemy', 1, 7, 3);
    place(s, 'enemy', 2, 6, 4, 0.5); place(s, 'enemy', 3, 7, 2, 0.85);
    place(s, 'enemy', 4, 8, 5); place(s, 'enemy', 5, 9, 3, 0.7);
    const brine = alive(s, 'player')[1];
    brine.energy = 5;
    s.selectedId = brine.id; s.abilityIdx = 1; s.mode = 'ability';
    s.cursor = { x: 6, y: 3 };
    s.floaters = [{ x: 6, y: 4, text: '-6', color: '#ff5252', t: 0.4 },
      { x: 3, y: 2, text: '🛡8', color: '#82b1ff', t: 0.2 }];
    s.log = ['Brinecaller lines up Saltspray on the clustered foes',
      'Kiln vent burns row 4 at round end', s.mission.objective];
    computeIntents(s); return s;
  }
  if (name === 'boss') {
    const s = newMission(23, 31);
    s.round = 7; s.floodRow = 4; s.nextFloodRow = 0;
    place(s, 'player', 0, 4, 3, 0.7); place(s, 'player', 1, 3, 4, 0.8);
    place(s, 'player', 2, 4, 5, 0.55); place(s, 'player', 3, 2, 2);
    place(s, 'player', 4, 5, 6, 0.85); place(s, 'player', 5, 2, 6, 0.9);
    place(s, 'enemy', 0, 7, 4, 0.62); place(s, 'enemy', 1, 8, 2, 0.8);
    place(s, 'enemy', 2, 8, 6, 0.45); place(s, 'enemy', 3, 9, 4);
    place(s, 'enemy', 4, 6, 1, 0.7); place(s, 'enemy', 5, 9, 7, 0.9);
    s.mission.grid[4][7] = 'brine'; s.mission.grid[6][8] = 'brine';
    const brine = alive(s, 'player')[1]; brine.energy = 6;
    s.selectedId = brine.id; s.abilityIdx = 3; s.mode = 'ability';
    s.cursor = { x: 7, y: 4 };
    s.arcs = [{ x1: 3, y1: 4, x2: 7, y2: 4, t: 0 }, { x1: 7, y1: 4, x2: 8, y2: 6, t: 0 }];
    s.floaters = [{ x: 7, y: 4, text: '-10', color: '#ff5252', t: 0.3 },
      { x: 8, y: 6, text: 'STUNNED', color: '#ffee58', t: 0.2 }];
    s.log = ['Storm Sluice chains through the flood row into the Mother',
      'Mother of Sluices: 62% — finish her before row 1 floods', s.mission.objective];
    computeIntents(s); return s;
  }
  // cover: densest battle, chain preview, flood + next flood, intents, preview panel
  const s = newMission(13, 7);
  s.round = 5; s.floodRow = 4; s.nextFloodRow = 7;
  place(s, 'player', 0, 3, 2, 0.85); place(s, 'player', 1, 3, 4);
  place(s, 'player', 2, 2, 5, 0.7); place(s, 'player', 3, 4, 6, 0.9);
  place(s, 'player', 4, 5, 1, 0.75); place(s, 'player', 5, 1, 3);
  const foes = [[6, 4, 0.8], [7, 3, 1], [6, 5, 0.55], [8, 4, 0.9], [7, 6, 0.7],
    [9, 2, 1], [8, 7, 0.6], [9, 5, 0.85], [6, 1, 0.95]];
  foes.forEach(([x, y, f], i) => place(s, 'enemy', i, x, y, f));
  // ensure brine under chain cluster so conduction is honest
  s.mission.grid[4][6] = 'brine'; s.mission.grid[3][7] = 'brine'; s.mission.grid[5][6] = 'brine';
  const brine = alive(s, 'player')[1]; brine.energy = 5;
  alive(s, 'player')[2].shield = 8;
  s.selectedId = brine.id; s.abilityIdx = 0; s.mode = 'ability';
  s.cursor = { x: 6, y: 4 };
  s.arcs = [{ x1: 3, y1: 4, x2: 6, y2: 4, t: 0 }, { x1: 6, y1: 4, x2: 7, y2: 3, t: 0 },
    { x1: 6, y1: 4, x2: 6, y2: 5, t: 0 }];
  s.floaters = [{ x: 6, y: 5, text: '-8', color: '#ff5252', t: 0.35 },
    { x: 2, y: 5, text: 'BLOCKED', color: '#b3e5fc', t: 0.15 },
    { x: 5, y: 1, text: '+1 ENERGY', color: '#d1c4e9', t: 0.25 }];
  s.log = ['Brine Bolt chains through wet brine across the flood row',
    'Flood row 5 now · row 8 floods next — move!', s.mission.objective];
  computeIntents(s); return s;
}
