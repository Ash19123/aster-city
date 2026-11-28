import { useEffect } from 'react';
import { isPaused, useStore } from '../store/useStore';
import { game } from '../systems/game';
import { closeOverlay, hook, interact, jumpOrRelease, manual, respawn, scrollStep } from '../systems/InteractionSystem';

const MOVE = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];

export function useControls() {
  useEffect(() => {
    let wheel = 0, lockedUntil = 0, drag: { x: number; y: number; sy: number; touch: boolean } | null = null;
    const playing = () => { const s = useStore.getState(); return s.phase === 'city' && !isPaused(s); };

    const down = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.code === 'Escape' && useStore.getState().phase === 'city') { closeOverlay(); return; }
      if (!playing() || el.closest('input, textarea, select')) return;
      if ((e.code === 'Space' || e.code === 'Enter') && el.closest('button, a')) return;
      if (MOVE.includes(e.code)) { e.preventDefault(); game.keys.add(e.code); manual(); }
      if (e.repeat) return;
      if (e.code === 'Space') { e.preventDefault(); jumpOrRelease(); }
      if (e.code === 'KeyF') hook();
      if (e.code === 'KeyE') interact();
      if (e.code === 'KeyR') respawn();
      if (e.code === 'PageDown') scrollStep(1);
      if (e.code === 'PageUp') scrollStep(-1);
    };
    const up = (e: KeyboardEvent) => game.keys.delete(e.code);
    const clear = () => { game.keys.clear(); game.stick.x = game.stick.y = 0; };

    const onWheel = (e: WheelEvent) => {
      if (!playing()) return;
      if (useStore.getState().mode === 'explore') {
        game.cam.dist = Math.min(28, Math.max(7, game.cam.dist + e.deltaY * 0.012));
        return;
      }
      const now = performance.now();
      if (now < lockedUntil) return;
      wheel += e.deltaY;
      if (Math.abs(wheel) > 60) { scrollStep(wheel > 0 ? 1 : -1); wheel = 0; lockedUntil = now + 700; }
    };

    const pDown = (e: PointerEvent) => {
      if (!(e.target instanceof HTMLCanvasElement)) return;
      drag = { x: e.clientX, y: e.clientY, sy: e.clientY, touch: e.pointerType === 'touch' };
    };
    const pMove = (e: PointerEvent) => {
      if (!drag || !playing()) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) < 3) return;
      drag.x = e.clientX;
      drag.y = e.clientY;
      game.cam.yaw -= dx * 0.005;
      if (!(drag.touch && useStore.getState().mode === 'tour')) game.cam.pitch = Math.min(1.1, Math.max(-0.25, game.cam.pitch + dy * 0.004));
      game.cam.dragAt = performance.now() / 1000;
    };
    const pUp = (e: PointerEvent) => {
      if (drag?.touch && playing() && useStore.getState().mode === 'tour') {
        const total = drag.sy - e.clientY;
        if (Math.abs(total) > 70) scrollStep(total > 0 ? 1 : -1);
      }
      drag = null;
    };

    addEventListener('keydown', down);
    addEventListener('keyup', up);
    addEventListener('blur', clear);
    addEventListener('wheel', onWheel, { passive: true });
    addEventListener('pointerdown', pDown);
    addEventListener('pointermove', pMove);
    addEventListener('pointerup', pUp);
    addEventListener('pointercancel', pUp);
    return () => {
      clear();
      removeEventListener('keydown', down);
      removeEventListener('keyup', up);
      removeEventListener('blur', clear);
      removeEventListener('wheel', onWheel);
      removeEventListener('pointerdown', pDown);
      removeEventListener('pointermove', pMove);
      removeEventListener('pointerup', pUp);
      removeEventListener('pointercancel', pUp);
    };
  }, []);
}
