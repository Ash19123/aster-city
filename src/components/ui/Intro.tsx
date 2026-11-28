import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { profile } from '../../data/profile';
import { useStore } from '../../store/useStore';
import { sfx } from '../../systems/audio';
import { game } from '../../systems/game';

export function enterCity() {
  game.cam.dragAt = performance.now() / 1000;
  useStore.getState().set({ phase: 'city' });
  sfx.click();
}

export function Intro() {
  const reduced = useStore((s) => s.reduced);
  const [beat, setBeat] = useState(reduced ? 2 : 0);
  useEffect(() => {
    if (reduced) return;
    const a = setTimeout(() => setBeat(1), 1900), b = setTimeout(() => setBeat(2), 4000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [reduced]);

  return (
    <div className="intro">
      <AnimatePresence mode="wait">
        {beat < 2 ? (
          <motion.div key={beat} className="newsflash" initial={{ scale: 0.4, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: beat ? 1.5 : -2, opacity: 1 }} exit={{ x: -600, opacity: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 18 }}>
            {beat === 0 ? <strong>BREAKING NEWS</strong> : <span>ASTER CITY HAS A NEW ARRIVAL.</span>}
          </motion.div>
        ) : (
          <motion.div key="title" className="title-card" initial={reduced ? false : { y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <p className="kicker">Every city has a hero. Every mind has a universe.</p>
            <h1>THE AMAZING WORLD<br />OF <em>AASRITHA</em></h1>
            <p className="sub">Not your average developer next door.</p>
            <p>Computer Science student. AI enthusiast. Researcher. Builder. Professional curiosity enthusiast.</p>
            <div className="links">
              <button className="btn btn-red btn-big" autoFocus onClick={enterCity}>Enter the city</button>
              <button className="btn" onClick={() => useStore.getState().set({ view: 'classic', phase: 'city' })}>Skip exploration (classic view)</button>
            </div>
            <p className="tiny">{profile.name} · {profile.tagline}</p>
          </motion.div>
        )}
      </AnimatePresence>
      {beat < 2 && <button className="btn skip" onClick={() => { game.introTime = 9; setBeat(2); }}>Skip intro</button>}
    </div>
  );
}
