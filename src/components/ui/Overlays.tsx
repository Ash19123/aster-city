/** Location panels, secrets, discovery pops, the web-line wipe and the ending. */
import { AnimatePresence, motion } from 'motion/react';
import { locations } from '../../data/locations';
import { useStore } from '../../store/useStore';
import { closeOverlay, openPanel } from '../../systems/InteractionSystem';
import { Dialog } from '../comic/Comic';
import { Section } from '../projects/Sections';

export function LocationPanel() {
  const id = useStore((s) => s.panel), reduced = useStore((s) => s.reduced);
  const i = locations.findIndex((l) => l.id === id);
  const l = locations[i];
  if (!l) return null;
  const next = locations[(i + 1) % locations.length];
  return (
    <>
      {!reduced && (
        <div key={`w${l.id}`} className="wipe" aria-hidden style={{ '--c': l.color } as React.CSSProperties}><span>{l.sfx}</span></div>
      )}
      <Dialog key={l.id} label={l.title} onClose={closeOverlay} className="sheet-side">
        <motion.div initial={reduced ? false : { opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: reduced ? 0 : 0.15 }}>
          <header className="location-head" style={{ background: l.color }}>
            <p>{l.name}</p>
            <h2>{l.title}</h2>
          </header>
          <div className="body">
            <Section id={l.id} />
            <button className="btn next" onClick={() => openPanel(next.id)}>Next page: {next.name} →</button>
          </div>
        </motion.div>
      </Dialog>
    </>
  );
}

export function Secrets() {
  const secret = useStore((s) => s.secret);
  if (!secret) return null;
  const close = () => useStore.getState().set({ secret: null });
  return (
    <Dialog label={secret === 'journal' ? 'Rooftop journal' : 'Secret room'} onClose={close} className="sheet-small">
      {secret === 'journal' ? (
        <div className="journal">
          <h2>Rooftop journal</h2>
          <p><b>Entry 1.</b> Asked “what if?” Again. This is how it starts.</p>
          <p><b>Entry 2.</b> Plot twist: it was a Python bug.</p>
          <p><b>Entry 3.</b> Research progress: still investigating.</p>
          <p><b>Entry 4.</b> Note to self: a result is not a result until it survives a second run.</p>
        </div>
      ) : (
        <div className="journal">
          <h2>The secret room</h2>
          <p>Behind the water tank: one whiteboard, three cold mugs and a poster that says <b>MEASURE IT BEFORE YOU CLAIM IT</b>.</p>
          <p>Another experiment. Another questionable amount of coffee.</p>
        </div>
      )}
    </Dialog>
  );
}

export function Toast() {
  const toast = useStore((s) => s.toast);
  return (
    <div className="toast-wrap" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} className="toast" initial={{ scale: 0.3, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: -2, opacity: 1 }} exit={{ y: -30, opacity: 0 }}>
            <strong>{toast.sfx}</strong><span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Ending() {
  const ending = useStore((s) => s.ending);
  if (!ending) return null;
  return (
    <Dialog label="You explored the whole city" onClose={() => useStore.getState().set({ ending: false })} className="sheet-small ending">
      <div className="burst" aria-hidden>{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ '--i': i } as React.CSSProperties} />)}</div>
      <h2>CITY EXPLORED!</h2>
      <p>You visited every corner of Aster City.</p>
      <p><b>The story is still being written.</b> Want to be in the next issue?</p>
      <button className="btn btn-red btn-big" onClick={() => { useStore.getState().set({ ending: false }); openPanel('contact'); }}>Say hello</button>
    </Dialog>
  );
}
