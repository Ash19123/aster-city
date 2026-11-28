/** Per-frame state. Kept outside React so the simulation never triggers re-renders. */
import { locations } from '../data/locations';
import { createPilot } from './MovementController';
import { createBody } from './SwingPhysics';
import type { Vec } from './cityLayout';

const [x, y, z] = locations[0].pad;

export const game = {
  body: createBody({ x, y, z }),
  /** Where to draw the hero: blended between the last two physics steps. */
  view: { x, y, z } as Vec,
  pilot: createPilot(),
  keys: new Set<string>(),
  stick: { x: 0, y: 0 },
  cam: { yaw: 0.5, pitch: 0.22, dist: 11.5, dragAt: -10 },
  hint: null as Vec | null,
  spin: 0,
  introTime: 0,
};
