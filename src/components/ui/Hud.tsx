import { BookOpen, Map, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { locations } from '../../data/locations';
import { isTouch, useStore } from '../../store/useStore';
import { openPanel, travelTo } from '../../systems/InteractionSystem';
import { toggleSound } from '../navigation/Menu';
import { TouchControls } from './TouchControls';

export function Hud() {
  const s = useStore();
  const touch = isTouch();
  const [hint, setHint] = useState(true);
  useEffect(() => { const t = setTimeout(() => setHint(false), 14000); return () => clearTimeout(t); }, []);
  const near = locations.find((l) => l.id === s.near);
  const goal = locations.find((l) => l.id === s.goal);
  const busy = s.panel || s.dossier || s.menu || s.secret || s.ending;

  return (
    <div className="hud" inert={!!busy}>
      <header>
        <button className="logo" onClick={() => travelTo('about', true)}>AASRITHA<small>Aster City</small></button>
        <div className="mode" role="group" aria-label="Control mode">
          <button aria-pressed={s.mode === 'tour'} onClick={() => s.set({ mode: 'tour' })}>Tour</button>
          <button aria-pressed={s.mode === 'explore'} onClick={() => s.set({ mode: 'explore', goal: null })}>Explore</button>
        </div>
        <div className="tools">
          <button className="icon" onClick={toggleSound} aria-label={s.sound ? 'Turn sound off' : 'Turn sound on'}>{s.sound ? <Volume2 /> : <VolumeX />}</button>
          <button className="icon" onClick={() => s.set({ view: 'classic' })} aria-label="Classic view"><BookOpen /><span>Classic</span></button>
          <button className="icon" onClick={() => s.set({ menu: true })} aria-label="Open map and menu"><Map /><span>Map</span></button>
        </div>
      </header>

      {hint && !busy && (
        <aside className="help">
          <button aria-label="Hide help" onClick={() => setHint(false)}>✕</button>
          <b>Hey! I'm Aasritha.</b>
          <p>I build things that start with a “what if?”</p>
          <ul>
            {s.mode === 'tour'
              ? <><li>{touch ? 'Swipe up' : 'Scroll'} to swing through the city.</li><li>{touch ? 'Drag' : 'Use your mouse'} to look around.</li></>
              : touch
                ? <><li>Left pad moves and steers.</li><li>Attach near a drone, then Release.</li></>
                : <><li>WASD to move, Space to jump or release.</li><li>Click a yellow drone to swing. Drag to look.</li></>}
            <li>{touch ? 'Tap' : 'Click'} the glowing locations to discover more.</li>
          </ul>
        </aside>
      )}

      <div className="prompt" aria-live="polite">
        {goal ? <span className="travel">Swinging to {goal.name}…</span>
          : near && (
            <button className="btn btn-yellow btn-big pop" key={near.id} onClick={() => openPanel(near.id)}>
              {!touch && <kbd>E</kbd>}Open: {near.title.startsWith('Got') ? 'Contact' : near.title}
            </button>
          )}
        {!goal && !near && s.canHook && !touch && <span className="travel">Click or press F to hook the marked drone</span>}
      </div>

      <nav aria-label="Portfolio locations">
        {locations.map((l, i) => (
          <button key={l.id} aria-current={s.current === l.id ? 'location' : undefined} style={{ '--c': l.color } as React.CSSProperties}
            onClick={() => (s.near === l.id ? openPanel(l.id) : travelTo(l.id, true))}>
            <i>{s.visited.includes(l.id) ? '✓' : i + 1}</i>{l.short}
          </button>
        ))}
      </nav>

      {touch && s.mode === 'explore' && <TouchControls />}
    </div>
  );
}
