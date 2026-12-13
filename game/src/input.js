// SALTWARD input: mouse tile picking + keyboard cursor, shared by main.js.
import { GX, GY, TILE } from './render.js';
import { COLS, ROWS } from './data.js';

export function tileFromEvent(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  const px = (ev.clientX - r.left) * (canvas.width / r.width);
  const py = (ev.clientY - r.top) * (canvas.height / r.height);
  const x = Math.floor((px - GX) / TILE), y = Math.floor((py - GY) / TILE);
  return x >= 0 && y >= 0 && x < COLS && y < ROWS ? { x, y } : null;
}

export function abilityRowFromEvent(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  const px = (ev.clientX - r.left) * (canvas.width / r.width);
  const py = (ev.clientY - r.top) * (canvas.height / r.height);
  if (px < 742 || px > 1252) return -1;
  for (let i = 0; i < 4; i++) {
    const ay = GY + 204 + i * 44;
    if (py >= ay && py <= ay + 38) return i;
  }
  return -1;
}

export const KEY_DIRS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};
