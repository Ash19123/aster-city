import { describe, expect, it } from 'vitest';
import { locations } from '../src/data/locations';
import { projects } from '../src/data/projects';
import { skills } from '../src/data/skills';
import { anchors, buildings } from '../src/systems/cityLayout';
import { autoStep, createPilot } from '../src/systems/MovementController';
import { DT, attach, createBody, dist, jump, release, step } from '../src/systems/SwingPhysics';

const pad = (i: number) => ({ x: locations[i].pad[0], y: locations[i].pad[1], z: locations[i].pad[2] });
const insideBuilding = (p: { x: number; y: number; z: number }) =>
  buildings.some((b) => Math.abs(p.x - b.x) < b.w / 2 && Math.abs(p.z - b.z) < b.d / 2 && p.y < b.top - 0.5);

describe('swing physics', () => {
  it('never stretches the rope and swings past the anchor', () => {
    const b = createBody({ x: 0, y: 60, z: 30 });
    b.grounded = false;
    const a = { x: 0, y: 75, z: 5 };
    expect(attach(b, a)).toBe(true);
    let passed = false;
    for (let i = 0; i < 600; i++) {
      step(b, { x: 0, z: 0 });
      expect(dist(b.p, a)).toBeLessThanOrEqual(b.rope!.length + 1e-6);
      passed ||= b.p.z < a.z - 3;
    }
    expect(passed).toBe(true);
  });

  it('releases, falls and lands without going through the floor', () => {
    const b = createBody(pad(0));
    attach(b, anchors[0]);
    for (let i = 0; i < 120; i++) step(b, { x: 0, z: 0 });
    release(b);
    for (let i = 0; i < 1200; i++) step(b, { x: 0, z: 0 });
    expect(b.grounded).toBe(true);
    expect(insideBuilding(b.p)).toBe(false);
  });

  it('refuses anchors that are below the hero or out of range', () => {
    const b = createBody(pad(0));
    expect(attach(b, { x: 0, y: 10, z: 0 })).toBe(false);
    expect(attach(b, { x: 0, y: 80, z: -200 })).toBe(false);
  });

  it('survives random input without leaving the world', () => {
    const b = createBody(pad(0));
    let seed = 1;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let input = { x: 0, z: 0 };
    for (let i = 0; i < 40000; i++) {
      if (i % 90 === 0) {
        input = { x: r() * 2 - 1, z: r() * 2 - 1.6 };
        if (r() < 0.5) release(b);
        else attach(b, anchors[Math.floor(r() * anchors.length)]);
      }
      step(b, input, DT);
      expect(b.p.y).toBeGreaterThan(-12);
      expect(Math.abs(b.p.x)).toBeLessThanOrEqual(92);
    }
  });
});

describe('game feel', () => {
  const walkOff = () => {
    const b = createBody(pad(0));
    for (let i = 0; i < 2000 && b.grounded; i++) step(b, { x: 0, z: -1 });
    expect(b.grounded).toBe(false);
    return b;
  };
  it('still jumps just after walking off a ledge, but not much later', () => {
    const soon = walkOff();
    for (let i = 0; i < 6; i++) step(soon, { x: 0, z: -1 });
    jump(soon);
    expect(soon.v.y).toBeGreaterThan(10);
    const late = walkOff();
    for (let i = 0; i < 40; i++) step(late, { x: 0, z: -1 });
    jump(late);
    expect(late.v.y).toBeLessThan(0);
  });
  it('remembers a jump pressed just before landing', () => {
    const b = createBody({ x: 0, y: 22.5, z: 0 });
    b.grounded = false;
    b.v.y = -6;
    jump(b);
    let bounced = false;
    for (let i = 0; i < 30; i++) { step(b, { x: 0, z: 0 }); bounced ||= b.v.y > 10; }
    expect(bounced).toBe(true);
  });
  it('turns in mid air without losing speed', () => {
    const b = createBody({ x: 0, y: 80, z: 0 });
    b.grounded = false;
    b.v.z = -28;
    for (let i = 0; i < 60; i++) step(b, { x: 1, z: 0 });
    expect(b.v.x).toBeGreaterThan(10);
    expect(Math.hypot(b.v.x, b.v.z)).toBeGreaterThan(25);
  });
  it('does not gain endless energy while hanging with no input', () => {
    const b = createBody({ x: 0, y: 60, z: 20 });
    b.grounded = false;
    attach(b, { x: 0, y: 75, z: 5 });
    let early = 0, late = 0;
    for (let i = 0; i < 4800; i++) {
      step(b, { x: 0, z: 0 });
      const s = Math.hypot(b.v.x, b.v.y, b.v.z);
      if (i < 600) early = Math.max(early, s);
      if (i > 4200) late = Math.max(late, s);
    }
    expect(late).toBeLessThan(early);
  });
});

describe('auto swing', () => {
  const fly = (from: number, to: number) => {
    const b = createBody(pad(from));
    const pilot = createPilot();
    let ropes = 0, last: unknown = null;
    for (let t = 0; t < 40; t += DT) {
      const done = autoStep(b, pilot, locations[to]);
      if (b.rope && b.rope !== last) ropes++;
      last = b.rope;
      if (done) return { t, ropes };
    }
    throw new Error(`stuck going ${from}->${to} at ${JSON.stringify(b.p)}`);
  };
  it.each(locations.slice(1).map((_, i) => [i, i + 1]))('travels %i -> %i using ropes', (a, c) => {
    const r = fly(a, c);
    expect(r.t).toBeLessThan(20);
    expect(r.ropes).toBeGreaterThan(0);
  });
  it('can travel between any two locations', () => {
    for (let a = 0; a < locations.length; a++)
      for (let c = 0; c < locations.length; c++) if (a !== c) fly(a, c);
  });
});

describe('content', () => {
  it('has unique project ids and no skill pointing at a missing project', () => {
    const ids = projects.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    skills.flatMap((g) => g.items).flatMap((s) => s.used ?? []).forEach((id) => expect(ids).toContain(id));
  });
});
