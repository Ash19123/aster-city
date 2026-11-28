import { BOUNDS, PIT, buildings, type Box, type Vec } from './cityLayout';

export const HALF = 0.55;
export const HEIGHT = 1.8;
const STEP = 0.45;

export const inPit = (x: number, z: number) => Math.abs(x - PIT.x) < PIT.half && Math.abs(z - PIT.z) < PIT.half;
export const groundAt = (x: number, z: number) => (inPit(x, z) ? PIT.floor : 0);

/** Highest walkable surface under a point. */
export function floorUnder(x: number, y: number, z: number, boxes: Box[] = buildings) {
  let f = groundAt(x, z);
  for (const b of boxes) {
    if (Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2 && b.top <= y + STEP && b.top > f) f = b.top;
  }
  return f;
}

export type Contact = { grounded: boolean; wall: boolean };

/** Resolves the hero (position = feet) against buildings, ground, pit walls and world bounds. */
export function collide(p: Vec, v: Vec, prev: Vec, boxes: Box[] = buildings): Contact {
  let grounded = false, wall = false;
  for (const b of boxes) {
    const ex = b.w / 2 + HALF, ez = b.d / 2 + HALF;
    const dx = p.x - b.x, dz = p.z - b.z;
    if (Math.abs(dx) >= ex || Math.abs(dz) >= ez || p.y >= b.top) continue;
    if (prev.y >= b.top - STEP) {
      p.y = b.top;
      if (v.y < 0) v.y = 0;
      grounded = true;
    } else if (ex - Math.abs(dx) < ez - Math.abs(dz)) {
      p.x = b.x + Math.sign(dx || 1) * ex;
      v.x = 0;
      wall = true;
    } else {
      p.z = b.z + Math.sign(dz || 1) * ez;
      v.z = 0;
      wall = true;
    }
  }
  // Below street level you can only be inside the pit.
  if (p.y < -STEP && inPit(prev.x, prev.z)) {
    const lim = PIT.half - HALF;
    const cx = Math.min(PIT.x + lim, Math.max(PIT.x - lim, p.x));
    const cz = Math.min(PIT.z + lim, Math.max(PIT.z - lim, p.z));
    if (cx !== p.x) { p.x = cx; v.x = 0; wall = true; }
    if (cz !== p.z) { p.z = cz; v.z = 0; wall = true; }
  }
  const g = groundAt(p.x, p.z);
  if (p.y <= g) {
    p.y = g;
    if (v.y < 0) v.y = 0;
    grounded = true;
  }
  if (p.x < BOUNDS.minX || p.x > BOUNDS.maxX) { p.x = Math.min(BOUNDS.maxX, Math.max(BOUNDS.minX, p.x)); v.x = 0; }
  if (p.z < BOUNDS.minZ || p.z > BOUNDS.maxZ) { p.z = Math.min(BOUNDS.maxZ, Math.max(BOUNDS.minZ, p.z)); v.z = 0; }
  if (p.y > BOUNDS.maxY) { p.y = BOUNDS.maxY; v.y = Math.min(0, v.y); }
  return { grounded, wall };
}

/** Fraction (0..1] of the segment a->b that is clear of buildings, used by the camera. */
export function clearFraction(a: Vec, b: Vec, boxes: Box[] = buildings) {
  let best = 1;
  const d = [b.x - a.x, b.y - a.y, b.z - a.z];
  const o = [a.x, a.y, a.z];
  for (const k of boxes) {
    const lo = [k.x - k.w / 2 - 0.4, -1, k.z - k.d / 2 - 0.4];
    const hi = [k.x + k.w / 2 + 0.4, k.top + 0.4, k.z + k.d / 2 + 0.4];
    let t0 = 0, t1 = best;
    for (let i = 0; i < 3 && t0 <= t1; i++) {
      if (Math.abs(d[i]) < 1e-9) {
        if (o[i] < lo[i] || o[i] > hi[i]) t0 = 2;
        continue;
      }
      const u = (lo[i] - o[i]) / d[i], w = (hi[i] - o[i]) / d[i];
      t0 = Math.max(t0, Math.min(u, w));
      t1 = Math.min(t1, Math.max(u, w));
    }
    if (t0 <= t1 && t0 > 0.02) best = t0;
  }
  return best;
}
