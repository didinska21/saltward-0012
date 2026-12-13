// SALTWARD render: canvas board, unit silhouettes, overlays, HUD panels.
// Layout 1280x800: header, 10x8 grid left, unit/preview panel right, turn order bottom.
import { COUNTS, TERRAIN, terrainByKey, COLS, ROWS } from './data.js';
import { alive, selected, terrainAt, reachable, rangeTiles, previewAttack, turnOrder, unitAt, key, dist } from './engine.js';

export const W = 1280, H = 800, GX = 14, GY = 72, TILE = 70;
export const tileCenter = (x, y) => ({ px: GX + x * TILE + TILE / 2, py: GY + y * TILE + TILE / 2 });

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function text(c, s, x, y, size, color, weight = 700, align = 'left') {
  c.font = `${weight} ${size}px system-ui, sans-serif`; c.fillStyle = color;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}

export function drawGame(c, s, ui) {
  const pan = s.mission.pan;
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, pan.sky); g.addColorStop(0.55, '#173a4d'); g.addColorStop(1, '#0d2233');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // sun + distant terrace lines
  c.globalAlpha = 0.35; c.fillStyle = pan.accent; c.beginPath(); c.arc(672, 34, 17, 0, 7); c.fill(); c.globalAlpha = 1;
  c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 2;
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 640 + i * 34);
    c.bezierCurveTo(320, 610 + i * 34, 900, 670 + i * 34, 1280, 625 + i * 34); c.stroke(); }

  // header
  text(c, 'SALTWARD', 16, 30, 34, '#fff8e1', 900);
  text(c, 'the sluice floods one row every round — plan around the water', 238, 32, 17, '#bfe9e4', 600);
  text(c, `MISSION ${s.missionIdx + 1}/24 · ${s.mission.name}`, 16, 58, 15, pan.accent, 800);
  text(c, `${COUNTS.forms} unit forms · ${COUNTS.abilities} abilities · ${COUNTS.foes} foes · ${COUNTS.missions} missions · ${COUNTS.terrain} terrain`,
    1264, 58, 14, '#e8f6f3', 700, 'right');
  text(c, `ROUND ${s.round} · ${s.phase === 'player' ? 'YOUR TURN' : 'ENEMY TURN'}`, 1264, 28, 20,
    s.phase === 'player' ? '#69f0ae' : '#ff8a80', 900, 'right');

  drawBoard(c, s, ui);
  drawPanel(c, s, ui);
  drawTurnOrder(c, s);
  if (s.over) drawEndBanner(c, s);
  if (ui.help) drawHelp(c);
}

function drawBoard(c, s, ui) {
  const sel = selected(s);
  const moveTiles = sel && s.phase === 'player' && !sel.moved ? reachable(s, sel).tiles : new Map();
  const ability = sel?.cls.abilities?.[s.abilityIdx];
  const atkTiles = sel && s.phase === 'player' && !sel.acted && ability
    ? rangeTiles(s, sel, Math.max(ability.range, sel.range)) : new Map();
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const t = terrainAt(s, x, y), px = GX + x * TILE, py = GY + y * TILE;
    c.fillStyle = (x + y) % 2 ? t.color : t.dark;
    if (t.key === 'salt') c.fillStyle = (x + y) % 2 ? s.mission.pan.ground : '#e7dcc0';
    rr(c, px + 1, py + 1, TILE - 2, TILE - 2, 7); c.fill();
    drawTerrainMark(c, t.key, px, py);
    if (y === s.floodRow) { c.fillStyle = 'rgba(0,150,200,.38)'; rr(c, px + 1, py + 1, TILE - 2, TILE - 2, 7); c.fill(); }
    if (y === s.nextFloodRow) { c.strokeStyle = 'rgba(0,229,255,.95)'; c.lineWidth = 3;
      c.setLineDash([7, 5]); rr(c, px + 3, py + 3, TILE - 6, TILE - 6, 6); c.stroke(); c.setLineDash([]); }
    if (moveTiles.has(key(x, y))) { c.fillStyle = 'rgba(41,182,246,.58)';
      c.strokeStyle = 'rgba(2,119,189,.9)'; c.lineWidth = 2; rr(c, px + 4, py + 4, TILE - 8, TILE - 8, 8); c.stroke();
      rr(c, px + 4, py + 4, TILE - 8, TILE - 8, 8); c.fill();
      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(px + TILE / 2, py + TILE / 2, 4, 0, 7); c.fill(); }
    if (atkTiles.has(key(x, y)) && unitAt(s, x, y)?.side === 'enemy') {
      c.strokeStyle = '#ff1744'; c.lineWidth = 4; rr(c, px + 3, py + 3, TILE - 6, TILE - 6, 8); c.stroke(); }
    else if (atkTiles.has(key(x, y)) && s.mode === 'ability') {
      c.fillStyle = 'rgba(255,64,129,.20)'; rr(c, px + 4, py + 4, TILE - 8, TILE - 8, 8); c.fill(); }
  }
  // flood labels
  text(c, '🌊 FLOOD', GX + COLS * TILE - 4, GY + s.floodRow * TILE + 13, 13, '#e1f5fe', 900, 'right');
  text(c, 'NEXT FLOOD →', GX + COLS * TILE - 4, GY + s.nextFloodRow * TILE + TILE - 12, 12, '#84ffff', 900, 'right');
  // cursor
  c.strokeStyle = '#fff'; c.lineWidth = 3;
  rr(c, GX + s.cursor.x * TILE + 2, GY + s.cursor.y * TILE + 2, TILE - 4, TILE - 4, 8); c.stroke();
  // chain arcs
  for (const a of s.arcs) {
    const p1 = tileCenter(a.x1, a.y1), p2 = tileCenter(a.x2, a.y2);
    c.strokeStyle = '#ffee58'; c.lineWidth = 5; c.beginPath(); c.moveTo(p1.px, p1.py);
    const mx = (p1.px + p2.px) / 2, my = (p1.py + p2.py) / 2 - 26;
    c.lineTo(mx, my); c.lineTo(p2.px, p2.py); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  }
  for (const u of alive(s)) drawUnit(c, s, u, sel);
  for (const f of s.floaters) {
    const p = tileCenter(f.x, f.y);
    text(c, f.text, p.px, p.py - 42 - f.t * 22, f.text.length > 8 ? 15 : 21, f.color, 900, 'center');
  }
}

function drawTerrainMark(c, k, px, py) {
  c.save(); c.translate(px + TILE / 2, py + TILE / 2);
  c.strokeStyle = 'rgba(60,45,20,.35)'; c.fillStyle = 'rgba(60,45,20,.30)'; c.lineWidth = 2;
  if (k === 'brine' || k === 'deep') { c.strokeStyle = 'rgba(255,255,255,.65)';
    for (const dy of [-12, 0, 12]) { c.beginPath(); c.moveTo(-22, dy);
      c.quadraticCurveTo(-8, dy - 7, 6, dy); c.quadraticCurveTo(16, dy + 6, 24, dy); c.stroke(); } }
  else if (k === 'crystal') { c.fillStyle = 'rgba(255,255,255,.85)';
    for (const [dx, h] of [[-14, 20], [0, 30], [14, 16]]) { c.beginPath();
      c.moveTo(dx - 7, 16); c.lineTo(dx, 16 - h); c.lineTo(dx + 7, 16); c.closePath(); c.fill(); } }
  else if (k === 'reed') { c.strokeStyle = '#33691e'; c.lineWidth = 3;
    for (const dx of [-16, -6, 5, 16]) { c.beginPath(); c.moveTo(dx, 20);
      c.quadraticCurveTo(dx + 4, 0, dx + (dx % 3) * 3, -20); c.stroke(); } }
  else if (k === 'rock') { c.fillStyle = '#37474f'; c.beginPath();
    c.moveTo(-24, 18); c.lineTo(-10, -16); c.lineTo(12, -22); c.lineTo(26, 18); c.closePath(); c.fill(); }
  else if (k === 'vent') { c.fillStyle = '#ff5722'; c.beginPath(); c.arc(0, 6, 13, 0, 7); c.fill();
    c.fillStyle = '#ffccbc'; c.beginPath(); c.arc(0, 2, 6, 0, 7); c.fill(); }
  else if (k === 'shade') { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath();
    c.moveTo(-26, -14); c.lineTo(26, -20); c.lineTo(10, 4); c.lineTo(-14, 8); c.closePath(); c.fill(); }
  else if (k === 'crack') { c.strokeStyle = '#8d6e63'; c.lineWidth = 2.5; c.beginPath();
    c.moveTo(-24, -10); c.lineTo(-6, 2); c.lineTo(4, -8); c.lineTo(22, 12); c.moveTo(-6, 2); c.lineTo(-12, 20); c.stroke(); }
  else if (k === 'sluice') { c.fillStyle = '#5d4037'; c.fillRect(-24, -18, 48, 36);
    c.strokeStyle = '#d7ccc8'; for (const dx of [-14, 0, 14]) { c.beginPath(); c.moveTo(dx, -18); c.lineTo(dx, 18); c.stroke(); } }
  else { c.fillStyle = 'rgba(180,150,90,.35)';
    for (const [dx, dy] of [[-16, -10], [10, 6], [18, -16], [-6, 16]]) { c.beginPath(); c.arc(dx, dy, 3, 0, 7); c.fill(); } }
  c.restore();
}

function drawUnit(c, s, u, sel) {
  const { px, py } = tileCenter(u.x, u.y);
  const done = u.side === 'player' && u.acted && u.moved;
  c.save(); if (done) c.globalAlpha = 0.55;
  // base ring: player teal, enemy red; selected gold pulsing
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(px, py + 24, 24, 8, 0, 0, 7); c.fill();
  c.lineWidth = sel?.id === u.id ? 5 : 3.5;
  c.strokeStyle = sel?.id === u.id ? '#ffd600' : u.side === 'player' ? '#00e5c7' : '#ff3d55';
  c.fillStyle = u.color; c.beginPath(); c.arc(px, py, 25, 0, 7); c.fill(); c.stroke();
  drawSilhouette(c, u.shape, px, py, u.side);
  c.restore();
  // HP bar + numbers
  const w = 58, frac = Math.max(0, u.hp / u.maxHp);
  c.fillStyle = 'rgba(0,0,0,.65)'; rr(c, px - w / 2, py - 40, w, 11, 4); c.fill();
  c.fillStyle = frac > 0.5 ? '#69f0ae' : frac > 0.25 ? '#ffd54f' : '#ff5252';
  rr(c, px - w / 2 + 1, py - 39, (w - 2) * frac, 9, 3); c.fill();
  text(c, `${u.hp}`, px, py - 34, 10, '#10222e', 900, 'center');
  if (u.shield) text(c, `🛡${u.shield}`, px + 26, py - 34, 12, '#82b1ff', 900, 'center');
  if (u.stunned) text(c, '✦STUN', px, py + 38, 11, '#ffee58', 900, 'center');
  else if (u.marked) text(c, '◎MARK', px, py + 38, 11, '#ff80ab', 900, 'center');
  else text(c, u.short.split(' ').map(w2 => w2[0]).join(''), px, py + 38, 11,
    u.side === 'player' ? '#d7fff6' : '#ffd7dc', 900, 'center');
  if (u.side === 'enemy' && u.intent) {
    const tgt = s.units.find(t => t.id === u.intent.targetId);
    text(c, `⚔${u.dmg}`, px + 24, py - 52, 13,
      u.intent.inRange ? '#ff5252' : '#ffb3ba', 900, 'center');
  }
  if (u.side === 'player' && !u.acted)
    text(c, '●', px - 27, py - 34, 14, '#69f0ae', 900, 'center');
}

function drawSilhouette(c, shape, px, py, side) {
  c.save(); c.translate(px, py);
  c.fillStyle = side === 'player' ? '#12303e' : '#2b0f16';
  c.strokeStyle = c.fillStyle; c.lineWidth = 4; c.lineCap = 'round';
  const head = (y = -12, r = 7) => { c.beginPath(); c.arc(0, y, r, 0, 7); c.fill(); };
  const body = () => { c.beginPath(); c.moveTo(-8, 18); c.lineTo(-5, -4); c.lineTo(5, -4); c.lineTo(8, 18); c.closePath(); c.fill(); };
  switch (shape) {
    case 'spear': head(); body(); c.beginPath(); c.moveTo(12, 18); c.lineTo(18, -22); c.stroke();
      c.beginPath(); c.moveTo(18, -26); c.lineTo(13, -14); c.lineTo(23, -14); c.closePath(); c.fill(); break;
    case 'wave': head(); body(); c.beginPath(); c.arc(0, 8, 15, 0.2, 2.9); c.stroke();
      c.beginPath(); c.arc(0, 13, 19, 0.2, 2.9); c.stroke(); break;
    case 'shield': head(-14); c.beginPath(); c.moveTo(0, -8); c.lineTo(16, -3); c.lineTo(13, 14);
      c.lineTo(0, 21); c.lineTo(-13, 14); c.lineTo(-16, -3); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.fillRect(-2, -5, 4, 18); break;
    case 'wheel': head(); body(); c.beginPath(); c.arc(13, 6, 10, 0, 7); c.stroke();
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4;
        c.beginPath(); c.moveTo(13 - 10 * Math.cos(a), 6 - 10 * Math.sin(a));
        c.lineTo(13 + 10 * Math.cos(a), 6 + 10 * Math.sin(a)); c.stroke(); } break;
    case 'crystal': c.beginPath(); c.moveTo(0, -24); c.lineTo(11, 4); c.lineTo(4, 20);
      c.lineTo(-6, 20); c.lineTo(-13, 0); c.closePath(); c.fill(); break;
    case 'reed': head(); body(); for (const dx of [-14, 14]) { c.beginPath();
      c.moveTo(dx, 20); c.quadraticCurveTo(dx + 5, -4, dx, -22); c.stroke(); } break;
    case 'flame': c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(15, -4, 9, 12);
      c.quadraticCurveTo(4, 22, -5, 18); c.quadraticCurveTo(-16, 8, -7, -8);
      c.quadraticCurveTo(-3, -16, 0, -24); c.fill(); break;
    case 'eye': c.beginPath(); c.ellipse(0, 0, 19, 11, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); break;
    case 'hammer': head(); body(); c.beginPath(); c.moveTo(6, 10); c.lineTo(18, -12); c.stroke();
      c.fillRect(9, -22, 18, 11); break;
    case 'gull': c.beginPath(); c.moveTo(-20, -4); c.quadraticCurveTo(-8, -18, 0, -4);
      c.quadraticCurveTo(8, -18, 20, -4); c.quadraticCurveTo(8, 2, 0, 8);
      c.quadraticCurveTo(-8, 2, -20, -4); c.fill(); break;
    case 'chain': for (const [dx, dy] of [[-10, -12], [0, 0], [10, 12]]) {
      c.beginPath(); c.ellipse(dx, dy, 9, 6, 0.7, 0, 7); c.stroke(); } break;
    case 'sun': c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4;
        c.beginPath(); c.moveTo(13 * Math.cos(a), 13 * Math.sin(a));
        c.lineTo(20 * Math.cos(a), 20 * Math.sin(a)); c.stroke(); } break;
    case 'crab': c.beginPath(); c.ellipse(0, 4, 16, 10, 0, 0, 7); c.fill();
      for (const dx of [-18, 18]) { c.beginPath(); c.arc(dx, -8, 8, 0, 7); c.fill(); } break;
    case 'serpent': case 'eel': c.lineWidth = 8; c.beginPath(); c.moveTo(-16, 16);
      c.quadraticCurveTo(14, 12, -8, -2); c.quadraticCurveTo(-18, -12, 6, -18); c.stroke();
      c.beginPath(); c.arc(10, -18, 7, 0, 7); c.fill(); break;
    case 'mother': head(-14, 9); c.beginPath(); c.moveTo(-18, 20); c.lineTo(-8, -6);
      c.lineTo(8, -6); c.lineTo(18, 20); c.closePath(); c.fill();
      c.strokeStyle = '#ffd54f'; c.lineWidth = 3; c.beginPath(); c.arc(0, -22, 12, 3.4, 6); c.stroke(); break;
    default: head(); body();
      c.beginPath(); c.moveTo(-14, -16); c.lineTo(-7, -6); c.moveTo(14, -16); c.lineTo(7, -6); c.stroke();
  }
  c.restore();
}

function drawPanel(c, s, ui) {
  const x = 728, w = 538;
  c.fillStyle = 'rgba(8,28,40,.88)'; rr(c, x, GY, w, 560, 14); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; c.stroke();
  const sel = selected(s), hover = unitAt(s, s.cursor.x, s.cursor.y);
  const focus = hover || sel;
  text(c, `🎯 ${s.mission.objective}`, x + 16, GY + 22, 17, '#ffe082', 900);
  text(c, `Foes left ${alive(s, 'enemy').length} · Squad ${alive(s, 'player').length}/6 · Kills ${s.kills} · Flood row ${s.floodRow + 1} → next ${s.nextFloodRow + 1}`,
    x + 16, GY + 46, 14.5, '#bfe9e4', 700);
  if (focus) {
    c.fillStyle = focus.color; c.beginPath(); c.arc(x + 42, GY + 92, 27, 0, 7); c.fill();
    drawSilhouette(c, focus.shape, x + 42, GY + 92, focus.side);
    text(c, focus.name.toUpperCase(), x + 82, GY + 80, 22, '#fff', 900);
    text(c, focus.side === 'player' ? focus.cls.role : `${focus.sigil.name} variant · intent: ${focus.intent ? 'strike ' + focus.dmg : '—'}`,
      x + 82, GY + 104, 14, '#bfe9e4', 600);
    const stats = `HP ${focus.hp}/${focus.maxHp}${focus.shield ? ' 🛡' + focus.shield : ''}   MOVE ${focus.move}   RANGE ${focus.range}   DMG ${focus.dmg}   SPD ${focus.speed}` +
      (focus.side === 'player' ? `   ⚡${focus.energy}` : '');
    text(c, stats, x + 16, GY + 136, 16.5, '#fff8e1', 800);
    const t = terrainAt(s, focus.x, focus.y);
    text(c, `Standing: ${t.name} — ${t.note}`, x + 16, GY + 158, 14, '#a7d8d2', 600);
  }
  // abilities of selected player unit
  if (sel && sel.side === 'player') {
    text(c, `ABILITIES — ${sel.short} (keys 1-4, click foe to strike)`, x + 16, GY + 188, 14, '#ffe082', 900);
    sel.cls.abilities.forEach((a, i) => {
      const ay = GY + 204 + i * 44, active = s.abilityIdx === i && s.mode === 'ability';
      const afford = sel.energy >= a.cost && !sel.acted;
      c.fillStyle = active ? '#7b1fa2' : afford ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.05)';
      rr(c, x + 14, ay, w - 28, 38, 9); c.fill();
      if (active) { c.strokeStyle = '#ea80fc'; c.lineWidth = 2.5; c.stroke(); }
      text(c, `${i + 1}  ${a.name}`, x + 26, ay + 19, 16.5, afford ? '#fff' : '#90a4ae', 800);
      text(c, `${a.kind.toUpperCase()} ${a.power || ''} · rng ${a.range} · ⚡${a.cost}`,
        x + w - 26, ay + 19, 14.5, '#ffecb3', 700, 'right');
    });
  }
  // damage preview for cursor foe
  const py = GY + 392;
  c.fillStyle = 'rgba(255,82,82,.14)'; rr(c, x + 14, py, w - 28, 78, 10); c.fill();
  c.strokeStyle = 'rgba(255,138,128,.6)'; c.lineWidth = 1.5; c.stroke();
  const ability = sel?.cls.abilities?.[s.abilityIdx];
  if (sel && hover && hover.side !== sel.side && ability) {
    const p = previewAttack(s, sel, hover, ability.power, ability.kind);
    text(c, `⚔ PREVIEW ${ability.name} → ${hover.name}`, x + 26, py + 18, 16, '#ffcdd2', 900);
    text(c, `${p.hit}% hit · ${p.dmg} dmg${p.kill ? ' · ☠ KILL' : ''} · ${p.why}${p.wet ? ' · WET: chain conducts' : ''}`,
      x + 26, py + 42, 16.5, '#fff', 800);
    const extra = ability.kind === 'chain' && p.chain.length > 1
      ? `Chain arcs to ${p.chain.length} foes through brine: ${p.chain.slice(0, 3).map(u => u.short.split(' ')[0]).join(' → ')}${p.chain.length > 3 ? ' → …' : ''}`
      : ability.kind === 'aoe' ? `Splash hits ${p.aoe.length} foes in the burst`
      : `Move = blue tiles · attack range = red frames · Tab next unit`;
    text(c, extra, x + 26, py + 64, 14, '#ffe0b2', 600);
  } else {
    text(c, '⚔ DAMAGE PREVIEW', x + 26, py + 18, 16, '#ffcdd2', 900);
    text(c, 'Hover / cursor a foe in range: hit %, damage, cover reason,', x + 26, py + 42, 15, '#fff', 700);
    text(c, 'chain-through-brine targets and kill marker appear here.', x + 26, py + 64, 15, '#fff', 700);
  }
  // log
  text(c, 'BATTLE LOG', x + 16, GY + 492, 13, '#ffe082', 900);
  s.log.slice(0, 3).forEach((l, i) =>
    text(c, '• ' + l, x + 16, GY + 514 + i * 20, 13.5, i ? '#a7d8d2' : '#fff', i ? 600 : 800));
}

function drawTurnOrder(c, s) {
  const y = 644;
  c.fillStyle = 'rgba(8,28,40,.88)'; rr(c, 14, y, 1252, 142, 14); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; c.stroke();
  text(c, 'TURN ORDER →', 30, y + 24, 16, '#ffe082', 900);
  text(c, 'Click unit/tile · WASD/arrows cursor · Enter confirm · Tab next · 1-4 ability · Space end turn · H help · R restart · N next mission',
    1250, y + 24, 13.5, '#bfe9e4', 600, 'right');
  const order = turnOrder(s), sel = selected(s);
  order.slice(0, 15).forEach((u, i) => {
    const x = 30 + i * 82, done = u.acted && u.moved;
    c.globalAlpha = done ? 0.42 : 1;
    c.fillStyle = u.color; rr(c, x, y + 42, 74, 62, 10); c.fill();
    if (sel?.id === u.id) { c.strokeStyle = '#ffd600'; c.lineWidth = 4; c.stroke(); }
    else { c.strokeStyle = u.side === 'player' ? '#00e5c7' : '#ff3d55'; c.lineWidth = 2.5; c.stroke(); }
    drawSilhouette(c, u.shape, x + 37, y + 66, u.side);
    text(c, u.short.slice(0, 9), x + 37, y + 96, 10.5, '#10222e', 900, 'center');
    text(c, `${u.hp}♥`, x + 37, y + 116, 11, u.side === 'player' ? '#69f0ae' : '#ff8a80', 900, 'center');
    c.globalAlpha = 1;
    if (i < Math.min(14, order.length - 1)) text(c, '›', x + 78, y + 73, 18, '#ffe082', 900, 'center');
  });
}

function drawEndBanner(c, s) {
  c.fillStyle = 'rgba(5,20,30,.72)'; rr(c, 190, 300, 560, 150, 18); c.fill();
  c.strokeStyle = s.over === 'win' ? '#69f0ae' : '#ff5252'; c.lineWidth = 4; c.stroke();
  text(c, s.over === 'win' ? '🏆 PAN CLEARED!' : '🌊 WASHED OUT', 470, 348, 42,
    s.over === 'win' ? '#69f0ae' : '#ff8a80', 900, 'center');
  text(c, s.over === 'win'
    ? `Mission ${s.missionIdx + 1}/24 done in ${s.round} rounds · press N for the next pan`
    : 'The flood took the squad · press R to retry this mission',
    470, 394, 17, '#fff', 700, 'center');
}

function drawHelp(c) {
  c.fillStyle = 'rgba(5,20,30,.92)'; rr(c, 240, 120, 800, 520, 18); c.fill();
  c.strokeStyle = '#ffe082'; c.lineWidth = 3; c.stroke();
  const lines = ['SALTWARD — how to play', '',
    'Defeat every foe on the pan. 24 missions across 6 salt pans.',
    'Each round the sluice floods ONE row (cyan): units there take 2,',
    'move slower, and brine conducts chain lightning to nearby foes.',
    'The NEXT flood row is always previewed with a dashed outline.',
    '',
    'Click a unit, click a blue tile to move, click a red-framed foe',
    'to strike. Keys 1-4 pick an ability (⚡energy refills each round,',
    'crystals grant +1). Hover a foe for the full damage preview.',
    'Terrain matters: reedbeds and rocks give cover, cracked salt',
    'takes +2 damage, kiln vents burn, shade sails heal.',
    '',
    'WASD/arrows cursor · Enter confirm · Tab next unit · Space end turn',
    'R restart mission · N next mission after a win · H close help'];
  lines.forEach((l, i) => text(c, l, 290, 168 + i * 30, i === 0 ? 30 : 18,
    i === 0 ? '#ffe082' : '#e8f6f3', i === 0 ? 900 : 600));
}

export { TERRAIN, terrainByKey };
