// SALTWARD engine: state, movement, ranges, combat preview, flood, enemy AI.
// Pure logic (no DOM) so the smoke test can import it in Node.
import { CLASSES, SIGILS, FOE_FAMILIES, MISSIONS, terrainByKey, COLS, ROWS, mulberry } from './data.js';

export const key = (x, y) => x + ',' + y;
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const inGrid = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;

const SQUAD = [0, 1, 2, 3, 5, 7]; // Harpooner Brinecaller Saltwarden Sluicehand Reedrunner Tidewatcher
let uid = 1;

export function makeUnit(side, formIdx, x, y) {
  if (side === 'player') {
    const cls = CLASSES[formIdx % 12], sig = SIGILS[Math.floor(formIdx / 12) % 6];
    return { id: uid++, side, cls, sigil: sig, name: `${sig.name} ${cls.name}`, short: cls.name,
      x, y, hp: cls.hp + sig.hp, maxHp: cls.hp + sig.hp, move: Math.max(2, cls.move + sig.move),
      range: cls.range, dmg: cls.dmg + sig.dmg, speed: cls.speed + sig.speed, color: cls.color,
      shape: cls.shape, energy: 3, shield: 0, moved: false, acted: false, stunned: 0, marked: 0, slow: 0 };
  }
  const fam = FOE_FAMILIES[formIdx % 14], sig = SIGILS[Math.floor(formIdx / 14) % 6];
  return { id: uid++, side, cls: fam, sigil: sig, name: `${sig.name} ${fam.name}`, short: fam.name,
    x, y, hp: fam.hp + sig.hp * 2, maxHp: fam.hp + sig.hp * 2, move: Math.max(2, fam.move + sig.move),
    range: fam.range, dmg: fam.dmg + sig.dmg, speed: fam.speed + sig.speed, color: fam.color,
    shape: fam.shape, energy: 0, shield: 0, moved: false, acted: false, stunned: 0, marked: 0, slow: 0,
    boss: fam.id === 13 };
}

export function newMission(missionIdx, seed = 7, squadHp = null) {
  uid = 1;
  const mission = MISSIONS[missionIdx % MISSIONS.length];
  const units = [];
  SQUAD.forEach((c, i) => {
    const u = makeUnit('player', c + (i % 6) * 12, i % 2, 1 + i);
    if (squadHp && squadHp[i] > 0) u.hp = Math.min(u.maxHp, squadHp[i] + 8);
    units.push(u);
  });
  const used = new Set(units.map(u => key(u.x, u.y)));
  for (const f of mission.foes) {
    let { x, y } = f, guard = 0;
    while ((used.has(key(x, y)) || terrainByKey[mission.grid[y][x]].cost > 50) && guard++ < 40) {
      y = (y + 1) % ROWS; if (guard % ROWS === 0) x = Math.max(5, x - 1);
    }
    used.add(key(x, y));
    const u = makeUnit('enemy', f.fam + f.variant * 14, x, y);
    const scale = 1 + missionIdx * 0.025;
    u.hp = u.maxHp = Math.round(u.maxHp * scale); u.dmg = Math.round(u.dmg * (1 + missionIdx * 0.012));
    units.push(u);
  }
  const state = { mission, missionIdx, units, round: 1, phase: 'player', seed,
    rnd: mulberry(seed * 100003 + missionIdx * 131), floodRow: 6, nextFloodRow: 2,
    log: [`${mission.name}`, mission.objective, 'Sluice preview: row 3 floods next round'],
    floaters: [], arcs: [], selectedId: units[1].id, cursor: { x: 1, y: 2 },
    mode: 'move', abilityIdx: 0, over: null, kills: 0, startedRound: 1 };
  computeIntents(state);
  return state;
}

export const alive = (s, side) => s.units.filter(u => u.hp > 0 && (!side || u.side === side));
export const unitAt = (s, x, y) => alive(s).find(u => u.x === x && u.y === y);
export const selected = s => s.units.find(u => u.id === s.selectedId && u.hp > 0);
export const terrainAt = (s, x, y) => terrainByKey[s.mission.grid[y][x]];
export const isWet = (s, x, y) => terrainAt(s, x, y).key === 'brine' || terrainAt(s, x, y).key === 'deep' || y === s.floodRow;

export function reachable(s, u) {
  const budget = Math.max(1, u.move - (u.slow ? 2 : 0));
  const best = new Map([[key(u.x, u.y), 0]]), prev = new Map(), q = [{ x: u.x, y: u.y, c: 0 }];
  while (q.length) {
    q.sort((a, b) => a.c - b.c); const cur = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = cur.x + dx, y = cur.y + dy;
      if (!inGrid(x, y)) continue;
      const t = terrainAt(s, x, y), occ = unitAt(s, x, y);
      if (t.cost > 50 || (occ && occ.side !== u.side)) continue;
      const c = cur.c + t.cost + (y === s.floodRow ? 1 : 0);
      if (c <= budget && c < (best.get(key(x, y)) ?? 99)) {
        best.set(key(x, y), c); prev.set(key(x, y), key(cur.x, cur.y)); q.push({ x, y, c });
      }
    }
  }
  for (const [k] of best) { const [x, y] = k.split(',').map(Number);
    if (unitAt(s, x, y) && !(x === u.x && y === u.y)) best.delete(k); }
  return { tiles: best, prev };
}

export function rangeTiles(s, u, range) {
  const out = new Map();
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++)
    if (Math.abs(x - u.x) + Math.abs(y - u.y) <= range && (x !== u.x || y !== u.y)) out.set(key(x, y), 1);
  return out;
}

export function coverOf(s, u) {
  let c = terrainAt(s, u.x, u.y).cover;
  for (const a of alive(s, u.side)) if (a !== u && dist(a, u) === 1 && a.shape === 'shield') c += 1;
  return c;
}

export function previewAttack(s, atk, def, power = atk.dmg, kind = 'strike') {
  const cover = coverOf(s, def), d = dist(atk, def);
  let hit = 92 - cover * 14 - Math.max(0, d - 3) * 5 + (def.marked ? 12 : 0);
  if (kind === 'aoe' || kind === 'chain' || kind === 'heal' || kind === 'shield') hit = 100;
  hit = Math.max(35, Math.min(100, hit));
  let dmg = Math.max(1, power - cover + (def.marked ? 2 : 0)
    + (terrainAt(s, def.x, def.y).key === 'crack' ? 2 : 0));
  const chain = kind === 'chain' ? chainTargets(s, def) : [];
  const aoe = kind === 'aoe' ? alive(s, def.side).filter(u => dist(u, def) <= 1) : [];
  return { hit, dmg, cover, chain, aoe, kill: dmg >= def.hp + def.shield,
    why: cover ? `${terrainAt(s, def.x, def.y).name} cover −${cover}` : 'no cover',
    wet: isWet(s, def.x, def.y) };
}

export function chainTargets(s, first) {
  const out = [first], seen = new Set([first.id]);
  let frontier = [first];
  while (frontier.length && out.length < 5) {
    const next = [];
    for (const u of frontier) for (const v of alive(s, u.side)) {
      if (seen.has(v.id) || dist(u, v) > 2) continue;
      if (out.length < 5 && (isWet(s, u.x, u.y) || isWet(s, v.x, v.y))) { seen.add(v.id); out.push(v); next.push(v); }
    }
    frontier = next;
  }
  return out;
}

function hurt(s, u, dmg, label) {
  const absorbed = Math.min(u.shield, dmg); u.shield -= absorbed;
  const real = dmg - absorbed; u.hp -= real;
  s.floaters.push({ x: u.x, y: u.y, text: real > 0 ? `-${real}` : 'BLOCKED', color: real > 0 ? '#ff5252' : '#b3e5fc', t: 0 });
  if (u.hp <= 0) { u.hp = 0; s.floaters.push({ x: u.x, y: u.y, text: 'DOWN', color: '#ffd54f', t: 0 });
    s.log.unshift(`${u.name} is down`); if (u.side === 'enemy') s.kills++; }
  return real;
}

export function applyAbility(s, atk, def, ability) {
  const p = previewAttack(s, atk, def, ability.power, ability.kind);
  const roll = s.rnd() * 100;
  atk.acted = true; atk.energy = Math.max(0, atk.energy - ability.cost);
  if (roll > p.hit) {
    s.floaters.push({ x: def.x, y: def.y, text: `MISS · ${p.why}`, color: '#eceff1', t: 0 });
    s.log.unshift(`${atk.short} ${ability.name} missed ${def.short} (${p.why})`);
    return { hit: false, preview: p };
  }
  const targets = ability.kind === 'chain' ? p.chain : ability.kind === 'aoe' ? p.aoe : [def];
  let prevT = atk;
  targets.forEach((t, i) => {
    if (ability.kind === 'heal') { const h = Math.min(ability.power, t.maxHp - t.hp); t.hp += h;
      s.floaters.push({ x: t.x, y: t.y, text: `+${h}`, color: '#69f0ae', t: 0 }); }
    else if (ability.kind === 'shield') { t.shield += ability.power;
      s.floaters.push({ x: t.x, y: t.y, text: `SHIELD ${ability.power}`, color: '#82b1ff', t: 0 }); }
    else {
      if (ability.kind === 'chain') s.arcs.push({ x1: prevT.x, y1: prevT.y, x2: t.x, y2: t.y, t: 0 });
      hurt(s, t, Math.max(1, p.dmg - i * 2), ability.name);
      if (ability.kind === 'stun' && t.hp > 0) { t.stunned = 1;
        s.floaters.push({ x: t.x, y: t.y, text: 'STUNNED', color: '#ffee58', t: 0 }); }
      if (ability.kind === 'mark' && t.hp > 0) t.marked = 2;
      if (ability.kind === 'push' && t.hp > 0) pushUnit(s, atk, t);
      if (ability.kind === 'flood' && t.hp > 0) { t.slow = 1; hurt(s, t, 2, 'flood'); }
    }
    prevT = t;
  });
  s.log.unshift(`${atk.short} used ${ability.name} on ${def.short} for ${p.dmg}`);
  checkEnd(s);
  return { hit: true, preview: p, targets };
}

export function pushUnit(s, from, u) {
  const dx = Math.sign(u.x - from.x), dy = Math.sign(u.y - from.y);
  const nx = u.x + (dx || 0), ny = u.y + (dx ? 0 : dy);
  if (inGrid(nx, ny) && !unitAt(s, nx, ny) && terrainAt(s, nx, ny).cost < 50) { u.x = nx; u.y = ny; }
  else hurt(s, u, 3, 'crash');
}

export function moveUnit(s, u, x, y) {
  u.x = x; u.y = y; u.moved = true;
  const t = terrainAt(s, x, y);
  if (t.key === 'crystal') { u.energy = Math.min(6, u.energy + 1);
    s.floaters.push({ x, y, text: '+1 ENERGY', color: '#d1c4e9', t: 0 }); }
  if (t.key === 'shade') u.hp = Math.min(u.maxHp, u.hp + 2);
  s.log.unshift(`${u.short} moved to ${t.name}`);
}

export function turnOrder(s) {
  return alive(s).slice().sort((a, b) => b.speed - a.speed || a.id - b.id);
}

export function computeIntents(s) {
  for (const e of alive(s, 'enemy')) {
    const targets = alive(s, 'player').sort((a, b) =>
      (dist(e, a) - (a.hp < 10 ? 3 : 0)) - (dist(e, b) - (b.hp < 10 ? 3 : 0)));
    e.intent = targets[0] ? { targetId: targets[0].id, dmg: e.dmg, inRange: dist(e, targets[0]) <= e.range } : null;
  }
}

export function enemyStep(s) {
  const e = alive(s, 'enemy').find(u => !u.acted);
  if (!e) return null;
  e.acted = true; e.moved = true;
  if (e.stunned) { e.stunned = 0; s.log.unshift(`${e.short} is stunned and loses its turn`);
    s.floaters.push({ x: e.x, y: e.y, text: 'STUNNED', color: '#ffee58', t: 0 }); return e; }
  computeIntents(s);
  let target = s.units.find(u => u.id === e.intent?.targetId && u.hp > 0) || alive(s, 'player')[0];
  if (!target) return e;
  if (dist(e, target) > e.range) {
    const { tiles } = reachable(s, e);
    let bestTile = null, bestScore = 1e9;
    for (const k of tiles.keys()) { const [x, y] = k.split(',').map(Number);
      const d = Math.abs(x - target.x) + Math.abs(y - target.y);
      const score = d * 10 - terrainAt(s, x, y).cover * 3 + (y === s.floodRow ? 6 : 0);
      if (score < bestScore) { bestScore = score; bestTile = { x, y }; } }
    if (bestTile) { e.x = bestTile.x; e.y = bestTile.y; }
  }
  target = alive(s, 'player').filter(u => dist(e, u) <= e.range)
    .sort((a, b) => a.hp - b.hp)[0];
  if (target) applyAbility(s, e, target, { name: 'Strike', kind: 'strike', power: e.dmg, range: e.range, cost: 0 });
  checkEnd(s);
  return e;
}

export function endPlayerPhase(s) {
  s.phase = 'enemy';
  for (const e of alive(s, 'enemy')) { e.acted = false; e.moved = false; }
  s.log.unshift(`— Enemy phase, round ${s.round} —`);
}

export function startRound(s) {
  s.round++; s.phase = 'player';
  s.floodRow = s.nextFloodRow;
  s.nextFloodRow = (s.floodRow + 3 + (s.round % 3)) % ROWS;
  for (const u of alive(s)) {
    u.moved = false; u.acted = false;
    if (u.side === 'player') u.energy = Math.min(6, u.energy + 1);
    if (u.marked) u.marked--;
    if (u.y === s.floodRow) { u.slow = 1; hurt(s, u, 2, 'flood'); }
    else u.slow = 0;
    if (terrainAt(s, u.x, u.y).key === 'vent') hurt(s, u, 3, 'vent');
  }
  s.log.unshift(`Round ${s.round}: sluice floods row ${s.floodRow + 1} · next row ${s.nextFloodRow + 1}`);
  computeIntents(s); checkEnd(s);
  const first = alive(s, 'player').find(u => !u.acted);
  if (first) s.selectedId = first.id;
}

export function checkEnd(s) {
  if (s.over) return s.over;
  if (!alive(s, 'enemy').length) { s.over = 'win'; s.log.unshift('PAN CLEARED — every foe defeated'); }
  else if (!alive(s, 'player').length) { s.over = 'lose'; s.log.unshift('The squad is washed out'); }
  return s.over;
}
