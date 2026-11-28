import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LocationId } from '../data/locations';

export const prefersReducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isTouch = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

type State = {
  view: 'city' | 'classic';
  phase: 'intro' | 'city';
  mode: 'tour' | 'explore';
  goal: LocationId | null;
  openOnArrive: boolean;
  current: LocationId;
  near: LocationId | null;
  panel: LocationId | null;
  dossier: string | null;
  menu: boolean;
  secret: 'journal' | 'room' | null;
  roped: boolean;
  canHook: boolean;
  sound: boolean;
  reduced: boolean;
  toast: { id: number; sfx: string; text: string } | null;
  ending: boolean;
  visited: LocationId[];
  badges: string[];
  found: string[];
  endingSeen: boolean;
  set: (s: Partial<State>) => void;
};

export const useStore = create<State>()(
  persist(
    (set) => ({
      view: prefersReducedMotion() || location.hash === '#classic' ? 'classic' : 'city',
      phase: 'intro', mode: 'tour', goal: null, openOnArrive: false, current: 'about', near: 'about',
      panel: null, dossier: null, menu: false, secret: null, roped: false, canHook: false,
      sound: false, reduced: prefersReducedMotion(), toast: null, ending: false,
      visited: [], badges: [], found: [], endingSeen: false,
      set: (s) => set(s),
    }),
    { name: 'aster-city', partialize: (s) => ({ visited: s.visited, badges: s.badges, found: s.found, endingSeen: s.endingSeen }) },
  ),
);

/** True while an overlay owns the screen, so the simulation and game input stop. */
export const isPaused = (s: State) => Boolean(s.panel || s.dossier || s.menu || s.secret || s.ending);
