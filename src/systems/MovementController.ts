/**
 * Auto-swing: drives the same physics body a player drives (real ropes, real arcs),
 * with a little steering help and a backpack booster so it always arrives.
 */
import type { Location } from '../data/locations';
import { anchors, type Vec } from './cityLayout';
import { DT, attach, canAttach, jump, release, step, type Body } from './SwingPhysics';

export type Pilot = { cooldown: number; best: number; stall: number; goal: string };
export const createPilot = (): Pilot => ({ cooldown: 0, best: Infinity, stall: 0, goal: '' });

const APPROACH = 24;

export const hasArrived = (b: Body, goal: Location) =>
  b.grounded && Math.hypot(b.p.x - goal.pad[0], b.p.z - goal.pad[2]) < 3.5 && Math.abs(b.p.y - goal.pad[1]) < 0.6;

function pickAnchor(b: Body, dx: number, dz: number): Vec | null {
  let best: Vec | null = null, score = Infinity;
  for (const a of anchors) {
    const ahead = (a.x - b.p.x) * dx + (a.z - b.p.z) * dz;
    if (ahead < 7 || ahead > 44 || !canAttach(b, a)) continue;
    const side = Math.abs((a.x - b.p.x) * dz - (a.z - b.p.z) * dx);
    const s = Math.abs(ahead - 24) + side * 1.4;
    if (s < score) { score = s; best = a; }
  }
  return best;
}

/** Advances one fixed step toward the goal. Returns true once the hero has landed on it. */
export function autoStep(b: Body, pilot: Pilot, goal: Location, dt = DT): boolean {
  if (pilot.goal !== goal.id) Object.assign(pilot, createPilot(), { goal: goal.id });
  const [gx, gy, gz] = goal.pad;
  const ox = gx - b.p.x, oz = gz - b.p.z;
  const d = Math.hypot(ox, oz);
  if (hasArrived(b, goal)) {
    b.rope = null;
    b.v.x *= 0.8;
    b.v.z *= 0.8;
    step(b, { x: 0, z: 0 }, dt);
    return true;
  }
  const dx = d > 1e-3 ? ox / d : 0, dz = d > 1e-3 ? oz / d : 0;
  pilot.cooldown -= dt;
  if (d < pilot.best - 2) { pilot.best = d; pilot.stall = 0; } else pilot.stall += dt;

  if (d < APPROACH) {
    b.rope = null;
    const k = 1 - Math.exp(-6 * dt);
    const speed = Math.min(d * 2, 20);
    b.v.x += (dx * speed - b.v.x) * k;
    b.v.z += (dz * speed - b.v.z) * k;
    const hover = gy < 0 ? 5 : gy + 3;
    if (d > 4 && b.p.y < hover) b.v.y = Math.max(b.v.y, 12);
    if (d <= 4 && b.p.y < gy - 0.5) b.v.y = Math.max(b.v.y, 14);
  } else {
    const r = b.rope;
    if (r) {
      const ahead = (r.anchor.x - b.p.x) * dx + (r.anchor.z - b.p.z) * dz;
      if ((ahead < -6 && b.v.y > -2) || r.age > 2.4) { release(b); pilot.cooldown = 0.22; }
    } else if (pilot.cooldown <= 0) {
      const a = pickAnchor(b, dx, dz);
      if (a) attach(b, a);
      else if (b.grounded) jump(b);
    }
    const k = 1 - Math.exp(-1.3 * dt);
    b.v.x += (dx * 27 - b.v.x) * k;
    b.v.z += (dz * 27 - b.v.z) * k;
    if (b.p.y < 24 && b.v.y < 8) b.v.y += 55 * dt;
    if (b.wall) b.v.y = Math.max(b.v.y, 17);
  }
  // Watchdog: if progress stops, cut the rope and boost above the rooftops.
  if (pilot.stall > 3.5) {
    b.rope = null;
    b.v.y = Math.max(b.v.y, b.p.y < 38 ? 18 : 0);
    if (pilot.stall > 6) { pilot.stall = 0; pilot.best = Infinity; }
  }
  step(b, { x: dx, z: dz }, dt);
  return false;
}
