/** Deterministic description of Aster City. No rendering here, so physics tests can use it. */
import { locations } from '../data/locations';

export type Vec = { x: number; y: number; z: number };
export type Box = { x: number; z: number; w: number; d: number; top: number; color: string; landmark?: boolean };

export const PIT = { x: 18, z: -300, half: 15, floor: -11 };
export const BOUNDS = { minX: -92, maxX: 92, minZ: -752, maxZ: 48, maxY: 90 };

export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** x of the swinging corridor at a given z. */
export function routeX(z: number) {
  const p = locations.map((l) => l.pad);
  if (z >= p[0][2]) return p[0][0];
  for (let i = 1; i < p.length; i++) {
    if (z >= p[i][2]) {
      const t = (p[i - 1][2] - z) / (p[i - 1][2] - p[i][2]);
      return p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t;
    }
  }
  return p[p.length - 1][0];
}

const PALETTE = ['#315BCE', '#18233F', '#A88AE8', '#F04444', '#FFD45C', '#2B3A67', '#E8775A', '#4C7BD9', '#6C55B8'];

function generateBuildings(): Box[] {
  const r = seeded(7);
  const out: Box[] = locations
    .filter((l) => l.pad[1] > 0)
    .map((l) => ({ x: l.pad[0], z: l.pad[2], w: 20, d: 20, top: l.pad[1], color: l.color, landmark: true }));
  for (let gz = 60; gz >= -770; gz -= 17) {
    for (let gx = -88; gx <= 88; gx += 17) {
      const x = gx + (r() - 0.5) * 3, z = gz + (r() - 0.5) * 3;
      const w = 8 + r() * 4.5, d = 8 + r() * 4.5, roll = r(), hr = r();
      const color = PALETTE[Math.floor(r() * PALETTE.length)];
      if (locations.some((l) => Math.abs(x - l.pad[0]) < 21 && Math.abs(z - l.pad[2]) < 21)) continue;
      if (Math.abs(x - PIT.x) < PIT.half + 8 && Math.abs(z - PIT.z) < PIT.half + 8) continue;
      const off = Math.abs(x - routeX(z));
      if (off < 17) {
        if (roll < 0.55) out.push({ x, z, w, d, top: 2.5 + hr * 5, color });
        continue;
      }
      if (roll < 0.08) continue;
      const tall = off < 32 ? 12 + hr * 26 : 18 + hr * hr * 50;
      out.push({ x, z, w, d, top: tall, color });
    }
  }
  return out;
}

export const buildings = generateBuildings();

function generateAnchors(): Vec[] {
  const out: Vec[] = [];
  const pads = locations.map((l) => l.pad);
  pads.forEach((p, i) => {
    out.push({ x: p[0] + 5, y: Math.max(p[1], 0) + 19, z: p[2] + 9 });
    const n = pads[i + 1];
    if (!n) return;
    [0.2, 0.4, 0.6, 0.8].forEach((t, k) => {
      const z = p[2] + (n[2] - p[2]) * t;
      out.push({ x: routeX(z) + (k % 2 ? 7 : -7), y: 46 + (k % 2) * 4, z });
    });
  });
  // Rooftop hook points on tall buildings beside the corridor, for free roaming.
  buildings.forEach((b, i) => {
    if (!b.landmark && b.top > 22 && i % 3 === 0) out.push({ x: b.x, y: b.top + 6, z: b.z });
  });
  return out;
}

export const anchors = generateAnchors();
