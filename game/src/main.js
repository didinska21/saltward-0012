// SALTWARD main: game loop, turn flow, player actions, campaign progression.
// SALTWARD — the sluice floods one row every round: 72 unit forms (12 classes x
// 6 sigils), 48 abilities, 84 foes, 24 missions, 10 terrain kinds.
import { drawGame } from './render.js';
import { newMission, alive, selected, unitAt, reachable, applyAbility, moveUnit,
  endPlayerPhase, enemyStep, startRound, computeIntents, dist, checkEnd } from './engine.js';
import { stagedShot } from './shots.js';
import { tileFromEvent, abilityRowFromEvent, KEY_DIRS } from './input.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = shot ? stagedShot(shot) : newMission(0, 7);
const ui = { help: false };
let enemyTimer = 0, last = performance.now();

function nextUnit() {
  const ready = alive(state, 'player').filter(u => !(u.acted && u.moved));
  if (!ready.length) return;
  const idx = ready.findIndex(u => u.id === state.selectedId);
  const u = ready[(idx + 1) % ready.length];
  state.selectedId = u.id; state.cursor = { x: u.x, y: u.y }; state.mode = 'move';
  sfx.select();
}

function confirmTile(x, y) {
  if (state.over || state.phase !== 'player') return;
  state.cursor = { x, y };
  const sel = selected(state), target = unitAt(state, x, y);
  if (target?.side === 'player') {
    state.selectedId = target.id; state.mode = 'move'; sfx.select(); return;
  }
  if (!sel || sel.side !== 'player') return;
  if (target?.side === 'enemy' && !sel.acted) {
    const ability = sel.cls.abilities[state.abilityIdx];
    const useBasic = state.mode !== 'ability';
    const ab = useBasic
      ? { name: 'Strike', kind: 'strike', power: sel.dmg, range: sel.range, cost: 0 }
      : ability;
    if (dist(sel, target) <= ab.range && sel.energy >= ab.cost) {
      const r = applyAbility(state, sel, target, ab);
      if (r.hit) (ab.kind === 'chain' ? sfx.chain : sfx.hit)(); else sfx.miss();
      computeIntents(state);
      if (state.over === 'win') sfx.win();
      else if (sel.acted && sel.moved) nextUnit();
      return;
    }
    state.log.unshift(`${target.short} out of ${ab.name} range ${ab.range} — move closer (blue tiles)`);
    return;
  }
  if (!sel.moved && reachable(state, sel).tiles.has(x + ',' + y) && !(x === sel.x && y === sel.y)) {
    moveUnit(state, sel, x, y); sfx.move(); state.mode = 'move';
    if (sel.acted) nextUnit();
  }
}

function endTurn() {
  if (state.over || state.phase !== 'player') return;
  endPlayerPhase(state); enemyTimer = 0.45; sfx.flood();
}

function restart(next = false) {
  const idx = next ? Math.min(23, state.missionIdx + 1) : state.missionIdx;
  const hp = next ? alive(state, 'player').map(u => u.hp) : null;
  state = newMission(idx, 7 + idx, hp);
  ui.help = false;
}

canvas.addEventListener('mousemove', ev => {
  const t = tileFromEvent(canvas, ev); if (t) state.cursor = t;
});
canvas.addEventListener('click', ev => {
  const row = abilityRowFromEvent(canvas, ev);
  if (row >= 0) { state.abilityIdx = row; state.mode = 'ability'; sfx.select(); return; }
  const t = tileFromEvent(canvas, ev); if (t) confirmTile(t.x, t.y);
});
window.addEventListener('keydown', ev => {
  const k = ev.key;
  if (KEY_DIRS[k]) {
    const [dx, dy] = KEY_DIRS[k];
    state.cursor.x = Math.max(0, Math.min(9, state.cursor.x + dx));
    state.cursor.y = Math.max(0, Math.min(7, state.cursor.y + dy));
    ev.preventDefault(); return;
  }
  if (k === 'Enter') confirmTile(state.cursor.x, state.cursor.y);
  else if (k === 'Tab') { ev.preventDefault(); nextUnit(); }
  else if (k === ' ') { ev.preventDefault(); endTurn(); }
  else if (k >= '1' && k <= '4') { state.abilityIdx = Number(k) - 1; state.mode = 'ability'; sfx.select(); }
  else if (k === 'Escape') { state.mode = 'move'; ui.help = false; }
  else if (k === 'h' || k === 'H') ui.help = !ui.help;
  else if (k === 'r' || k === 'R') restart(false);
  else if (k === 'n' || k === 'N') { if (state.over === 'win') restart(true); }
  else if (k === 'e' || k === 'E') endTurn();
});

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  for (const f of state.floaters) f.t += dt;
  state.floaters = state.floaters.filter(f => f.t < 1.4);
  if (!shot && state.phase === 'enemy' && !state.over) {
    enemyTimer -= dt;
    if (enemyTimer <= 0) {
      const stepped = enemyStep(state);
      enemyTimer = 0.55;
      if (!stepped) { startRound(state); sfx.flood(); }
      if (state.over) sfx.win();
    }
  }
  checkEnd(state);
  drawGame(ctx, state, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
