import { useEffect } from 'react';
import { Menu } from '../components/navigation/Menu';
import { Hud } from '../components/ui/Hud';
import { Intro } from '../components/ui/Intro';
import { LocationPanel, Secrets, Ending } from '../components/ui/Overlays';
import { useControls } from '../hooks/useControls';
import { useStore } from '../store/useStore';
import { game } from '../systems/game';
import CityScene from '../scenes/CityScene';

export default function CityPage() {
  const phase = useStore((s) => s.phase);
  useControls();
  useEffect(() => () => { game.keys.clear(); useStore.getState().set({ goal: null, panel: null, menu: false, secret: null, ending: false }); }, []);
  return (
    <main className="city">
      <h1 className="sr-only">The Amazing World of Aasritha: interactive city portfolio</h1>
      <CityScene />
      <div className="halftone" aria-hidden />
      {phase === 'intro' ? <Intro /> : <><Hud /><LocationPanel /><Menu /><Secrets /><Ending /></>}
    </main>
  );
}
