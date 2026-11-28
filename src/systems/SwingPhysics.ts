/** Fixed-step pendulum simulation: gravity, a rope that only pulls (never pushes), momentum and collisions. */
import type { Vec } from './cityLayout';
import { collide, floorUnder } from './CollisionSystem';

export const DT = 1 / 120;
export const ROPE_RANGE = 62;
const GRAVITY = -24, FALL_GRAVITY = -29, MAX_FALL = 42, MAX_SPEED = 48, RUN = 13, REEL = 12;
const COYOTE = 0.13, BUFFER = 0.16;

export type Rope = { anchor: Vec; length: number; target: number; age: number };
export type Body = {
  p: Vec; v: Vec; grounded: boolean; wall: boolean; rope: Rope | null;
  /** Position one step ago, so drawing can blend between fixed steps. */
  prev: Vec;
  /** Time left in which a jump still works after leaving a ledge. */
  coyote: number;
  /** Time left in which an early jump press will fire on landing. */
  buffer: number;
};
/** x/z: desired world direction, length <= 1. */
export type Input = { x: number; z: number };

export const createBody = (p: Vec): Body => ({ p: { ...p }, prev: { ...p }, v: { x: 0, y: 0, z: 0 }, grounded: true, wall: false, rope: null, coyote: 0, buffer: 0 });
export const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

export const canAttach = (b: Body, a: Vec) => a.y > b.p.y + 3 && dist(a, b.p) <= ROPE_RANGE;

export function attach(b: Body, anchor: Vec): boolean {
  if (!canAttach(b, anchor)) return false;
  const length = dist(anchor, b.p);
  // Reel in so the bottom of the arc clears whatever is below: check under the anchor and on the way there.
  const floor = Math.max(...[1, 0.65, 0.35].map((t) => floorUnder(b.p.x + (anchor.x - b.p.x) * t, anchor.y - 8, b.p.z + (anchor.z - b.p.z) * t)));
  b.rope = { anchor, length, target: Math.max(6, Math.min(length * 0.84, anchor.y - floor - 3.5)), age: 0 };
  if (b.grounded) { b.v.y = Math.max(b.v.y, 9); b.grounded = false; }
  b.coyote = 0;
  return true;
}

/** Letting go flings the hero along the arc; timing it on the upswing carries furthest. */
export function release(b: Body) {
  if (!b.rope) return;
  b.rope = null;
  const rising = Math.max(0, b.v.y);
  if (rising > 0) { b.v.x *= 1.07; b.v.z *= 1.07; }
  b.v.y += 3 + Math.min(3, rising * 0.15);
}

/** Jump from the ground (or just after leaving it), release from a rope, or hop up a wall. */
export function jump(b: Body) {
  if (b.rope) return release(b);
  if (b.grounded || b.coyote > 0) b.v.y = 12;
  else if (b.wall) b.v.y = 16;
  else { b.buffer = BUFFER; return; }
  b.grounded = false;
  b.coyote = 0;
}

function control(b: Body, input: Input, dt: number) {
  const v = b.v, amount = Math.min(1, Math.hypot(input.x, input.z));
  const flat = Math.hypot(v.x, v.z);
  if (b.grounded && !b.rope) {
    // Quick to start and stop; a fast landing slides out instead of halting dead.
    const k = ease(flat > RUN + 2 ? 4.5 : amount ? 11 : 14, dt);
    v.x += (input.x * RUN - v.x) * k;
    v.z += (input.z * RUN - v.z) * k;
    return;
  }
  if (!amount) return;
  const ix = input.x / amount, iz = input.z / amount;
  // Steering turns the flight path without costing speed.
  if (flat > 3 && v.x * ix + v.z * iz > -0.5 * flat) {
    const turn = Math.atan2(v.x * iz - v.z * ix, v.x * ix + v.z * iz);
    const a = Math.sign(turn) * Math.min(Math.abs(turn), (b.rope ? 1.1 : 1.7) * amount * dt);
    const c = Math.cos(a), s = Math.sin(a), x = v.x;
    v.x = x * c - v.z * s;
    v.z = x * s + v.z * c;
  }
  // Gentle thrust, which fades out once already moving quickly that way.
  const along = v.x * ix + v.z * iz;
  const push = (b.rope ? 14 : 11) * amount * Math.max(0, Math.min(1, (26 - along) / 10));
  v.x += ix * push * dt;
  v.z += iz * push * dt;
  // Pumping: leaning into the swing near the bottom of the arc builds speed.
  const r = b.rope;
  if (r && b.p.y < r.anchor.y - r.length * 0.55 && along > 2) {
    const speed = Math.hypot(v.x, v.y, v.z);
    if (speed < 38) {
      const k = (7 * amount * dt) / speed;
      v.x += v.x * k; v.y += v.y * k; v.z += v.z * k;
    }
  }
}

/** Keeps the hero within the rope's length and turns the lost outward motion into swing. */
function constrain(b: Body, r: Rope, shortenedFrom: number) {
  const { p, v } = b;
  const d = dist(p, r.anchor);
  if (d <= r.length) return;
  const nx = (p.x - r.anchor.x) / d, ny = (p.y - r.anchor.y) / d, nz = (p.z - r.anchor.z) / d;
  p.x = r.anchor.x + nx * r.length;
  p.y = r.anchor.y + ny * r.length;
  p.z = r.anchor.z + nz * r.length;
  const out = v.x * nx + v.y * ny + v.z * nz;
  const before = Math.hypot(v.x, v.y, v.z);
  if (out > 0) { v.x -= out * nx; v.y -= out * ny; v.z -= out * nz; }
  const after = Math.hypot(v.x, v.y, v.z);
  if (after < 0.5) return;
  // A rope snapping tight keeps most of the speed, unless the motion was almost straight away from the anchor.
  let scale = out > 0 && after > before * 0.3 ? (after + (before - after) * 0.7) / after : 1;
  // Shortening a taut rope speeds up the swing, like a skater pulling their arms in.
  if (shortenedFrom > r.length) scale *= Math.sqrt(shortenedFrom / r.length);
  v.x *= scale; v.y *= scale; v.z *= scale;
}

export function step(b: Body, input: Input, dt = DT) {
  const { p, v } = b;
  b.prev.x = p.x; b.prev.y = p.y; b.prev.z = p.z;
  const wasGrounded = b.grounded;
  control(b, input, dt);
  if (!b.grounded || b.rope) {
    const drag = Math.exp(-(b.rope ? 0.035 : 0.07) * dt);
    v.x *= drag;
    v.z *= drag;
  }
  v.y += (b.rope || v.y > 0 ? GRAVITY : FALL_GRAVITY) * dt;
  if (!b.rope) v.y = Math.max(v.y, -MAX_FALL);
  p.x += v.x * dt;
  p.y += v.y * dt;
  p.z += v.z * dt;

  const r = b.rope;
  if (r) {
    r.age += dt;
    const from = r.length;
    if (r.length > r.target) r.length = Math.max(r.target, r.length - REEL * dt);
    constrain(b, r, from);
  }
  const speed = Math.hypot(v.x, v.y, v.z);
  if (speed > MAX_SPEED) { const s = MAX_SPEED / speed; v.x *= s; v.y *= s; v.z *= s; }
  const c = collide(p, v, b.prev);
  b.grounded = c.grounded;
  b.wall = c.wall;

  b.buffer = Math.max(0, b.buffer - dt);
  if (b.grounded) {
    b.coyote = 0;
    if (b.buffer > 0 && !b.rope) { b.buffer = 0; jump(b); }
  } else if (wasGrounded && !b.rope && v.y <= 0) b.coyote = COYOTE;
  else b.coyote = Math.max(0, b.coyote - dt);
}

export const needsRespawn = (b: Body) => !Number.isFinite(b.p.x + b.p.y + b.p.z) || b.p.y < -30;
