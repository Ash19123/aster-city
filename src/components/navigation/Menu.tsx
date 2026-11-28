import { locations } from '../../data/locations';
import { projects } from '../../data/projects';
import { useStore } from '../../store/useStore';
import { setSound } from '../../systems/audio';
import { EMBLEMS, openPanel, respawn, travelTo } from '../../systems/InteractionSystem';
import { Dialog } from '../comic/Comic';
import { Links } from '../projects/Sections';

export function toggleSound() {
  const on = !useStore.getState().sound;
  setSound(on);
  useStore.getState().set({ sound: on });
}

export function Menu() {
  const s = useStore();
  if (!s.menu) return null;
  const close = () => s.set({ menu: false });
  return (
    <Dialog label="City map and settings" onClose={close}>
      <h2>City map</h2>
      <ul className="map">
        {locations.map((l) => (
          <li key={l.id} style={{ '--c': l.color } as React.CSSProperties}>
            <span><b>{l.title}</b><small>{l.name}{s.visited.includes(l.id) ? ' · visited ✓' : ''}</small></span>
            <button className="btn" onClick={() => travelTo(l.id, true)}>Swing there</button>
            <button className="btn btn-yellow" onClick={() => openPanel(l.id)}>Read now</button>
          </li>
        ))}
      </ul>
      <div className="links">
        <button className="btn btn-ink" onClick={() => s.set({ view: 'classic', menu: false })}>Classic view (no 3D)</button>
        <button className="btn" aria-pressed={s.sound} onClick={toggleSound}>Sound: {s.sound ? 'on' : 'off'}</button>
        <button className="btn" aria-pressed={s.reduced} onClick={() => s.set({ reduced: !s.reduced })}>Reduced motion: {s.reduced ? 'on' : 'off'}</button>
        <button className="btn" onClick={() => { respawn(); close(); }}>Unstick me</button>
      </div>
      <h3>Controls</h3>
      <dl className="controls">
        {[['W / ↑', 'Move forward'], ['A D / ← →', 'Steer'], ['Space', 'Jump, release, or hop up a wall'], ['Left click / F', 'Attach to a hook drone'], ['Drag', 'Look around'], ['Scroll / PgUp PgDn', 'Tour mode: travel to next place. Explore mode: zoom'], ['E', 'Open the nearby location'], ['R', 'Respawn'], ['Esc', 'Menu or close']].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <p className="tiny">Collected: {s.visited.length}/{locations.length} places · {s.badges.length}/{projects.length} project badges · {s.found.filter((f) => f.startsWith('emblem')).length}/{EMBLEMS} gear-bug emblems</p>
      <Links />
    </Dialog>
  );
}
