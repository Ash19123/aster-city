import { useRef, useState } from 'react';
import { locations } from '../../data/locations';
import { useStore } from '../../store/useStore';
import { game } from '../../systems/game';
import { hook, jumpOrRelease, manual, travelTo } from '../../systems/InteractionSystem';

function Stick() {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const id = useRef<number | null>(null);
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (id.current !== e.pointerId) return;
    const r = e.currentTarget.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    setKnob({ x, y });
    game.stick.x = Math.abs(x) < 0.18 ? 0 : x;
    game.stick.y = Math.abs(y) < 0.18 ? 0 : -y;
    if (game.stick.x || game.stick.y) manual();
  };
  const end = () => { id.current = null; setKnob({ x: 0, y: 0 }); game.stick.x = game.stick.y = 0; };
  return (
    <div className="stick" aria-label="Movement pad: drag to move and steer" role="application"
      onPointerDown={(e) => { id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
      onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
      <span style={{ transform: `translate(${knob.x * 34}px, ${knob.y * 34}px)` }} />
    </div>
  );
}

export function TouchControls() {
  const roped = useStore((s) => s.roped), canHook = useStore((s) => s.canHook), goal = useStore((s) => s.goal);
  const next = () => {
    const s = useStore.getState();
    const i = locations.findIndex((l) => l.id === s.current);
    travelTo(locations[(i + 1) % locations.length].id);
  };
  return (
    <div className="touch">
      <Stick />
      <div className="touch-buttons">
        <button className="round yellow" aria-pressed={!!goal} onClick={() => (goal ? useStore.getState().set({ goal: null }) : next())}>{goal ? 'Stop' : 'Auto swing'}</button>
        <button className="round blue" disabled={!canHook && !roped} onClick={() => hook()}>Attach</button>
        <button className="round red" onClick={jumpOrRelease}>{roped ? 'Release' : 'Jump'}</button>
      </div>
    </div>
  );
}
