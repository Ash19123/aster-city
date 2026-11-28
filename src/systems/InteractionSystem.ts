/** Every user intention goes through here: UI, keyboard, touch and 3D clicks. */
import { locations, type LocationId } from '../data/locations';
import { projects } from '../data/projects';
import { useStore } from '../store/useStore';
import { anchors, type Vec } from './cityLayout';
import { sfx } from './audio';
import { game } from './game';
import { createPilot } from './MovementController';
import { attach, canAttach, createBody, jump, release } from './SwingPhysics';

const get = useStore.getState;
const set = (s: Parameters<ReturnType<typeof get>['set']>[0]) => get().set(s);
export const byId = (id: LocationId) => locations.find((l) => l.id === id)!;
export const EMBLEMS = 5;

let toastId = 0;
export function toast(sfxWord: string, text: string) {
  const id = ++toastId;
  set({ toast: { id, sfx: sfxWord, text } });
  setTimeout(() => { if (get().toast?.id === id) set({ toast: null }); }, 3200);
}

export function discover(key: string, text: string) {
  if (get().found.includes(key)) { toast('PSST!', text); return; }
  set({ found: [...get().found, key] });
  game.spin = 1;
  sfx.find();
  toast('FOUND!', text);
}

export function travelTo(id: LocationId, openOnArrive = false) {
  game.pilot = createPilot();
  set({ goal: id, openOnArrive, panel: null, menu: false, dossier: null, phase: 'city' });
  sfx.click();
}

export function openPanel(id: LocationId) {
  const s = get();
  const visited = s.visited.includes(id) ? s.visited : [...s.visited, id];
  set({ panel: id, menu: false, dossier: null, visited, current: id });
  sfx.click();
}

export function closeOverlay() {
  const s = get();
  if (s.dossier) set({ dossier: null });
  else if (s.secret) set({ secret: null });
  else if (s.ending) set({ ending: false });
  else if (s.panel) {
    set({ panel: null });
    if (!s.endingSeen && s.visited.length >= locations.length) set({ ending: true, endingSeen: true });
  } else set({ menu: !s.menu });
}

export function openDossier(id: string) {
  const s = get();
  if (!projects.some((p) => p.id === id)) return;
  if (!s.badges.includes(id)) {
    set({ badges: [...s.badges, id] });
    toast('BADGE!', `Project badge collected (${s.badges.length + 1}/${projects.length})`);
  }
  set({ dossier: id });
  sfx.click();
}

export function manual() {
  const s = get();
  if (s.goal || s.mode === 'tour') set({ goal: null, mode: 'explore' });
}

/** Best hook point roughly along the camera heading. */
export function bestAnchor(): Vec | null {
  const b = game.body, fx = -Math.sin(game.cam.yaw), fz = -Math.cos(game.cam.yaw);
  let best: Vec | null = null, score = Infinity;
  for (const a of anchors) {
    if (a === b.rope?.anchor || !canAttach(b, a)) continue;
    const ahead = (a.x - b.p.x) * fx + (a.z - b.p.z) * fz;
    const side = Math.abs((a.x - b.p.x) * fz - (a.z - b.p.z) * fx);
    // Anything ahead beats anything behind, but a hook behind is better than none.
    const sc = Math.abs(ahead - 22) + side * 1.3 + (ahead < 2 ? 1000 : 0);
    if (sc < score) { score = sc; best = a; }
  }
  return best;
}

export function hook(anchor: Vec | null = bestAnchor()) {
  manual();
  if (anchor && attach(game.body, anchor)) sfx.hook();
  else toast('WHIFF!', 'No hook point in reach. Face a glowing drone and try again.');
}

export function jumpOrRelease() {
  manual();
  jump(game.body);
}

export function letGo() { release(game.body); }

export function interact() {
  const s = get();
  if (s.near) openPanel(s.near);
}

export function respawn(id?: LocationId) {
  const p = game.body.p;
  const l = id ? byId(id) : locations.reduce((a, c) => (Math.abs(c.pad[2] - p.z) < Math.abs(a.pad[2] - p.z) ? c : a));
  game.body = createBody({ x: l.pad[0], y: l.pad[1], z: l.pad[2] });
  set({ goal: null });
}

export function scrollStep(dir: 1 | -1) {
  const s = get();
  const from = locations.findIndex((l) => l.id === (s.goal ?? s.current));
  const next = locations[Math.min(locations.length - 1, Math.max(0, from + dir))];
  if (next.id !== (s.goal ?? s.near)) travelTo(next.id);
}
