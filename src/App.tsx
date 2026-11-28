import { MotionConfig } from 'motion/react';
import { Component, Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import { Dossier } from './components/projects/Dossier';
import { Toast } from './components/ui/Overlays';
import ClassicView from './pages/ClassicView';
import { useStore } from './store/useStore';

// The 3D code is only downloaded when the city is actually shown.
const CityPage = lazy(() => import('./pages/CityPage'));

function hasWebGL() {
  try {
    if (new URLSearchParams(location.search).has('nowebgl')) return false;
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch { return false; }
}

class Fallback extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function Loading() {
  return (
    <div className="loading" role="status">
      <div className="spark" aria-hidden>✦</div>
      <p>Drawing Aster City…</p>
      <button className="btn" onClick={() => useStore.getState().set({ view: 'classic' })}>Skip to classic view</button>
    </div>
  );
}

export default function App() {
  const [webgl, setWebgl] = useState(hasWebGL);
  const view = useStore((s) => s.view), reduced = useStore((s) => s.reduced);
  const city = view === 'city' && webgl;
  useEffect(() => {
    document.documentElement.classList.toggle('reduced', reduced);
    document.documentElement.classList.toggle('in-city', city);
    history.replaceState(null, '', city ? location.pathname + location.search : '#classic');
    if (!city) scrollTo(0, 0);
  }, [reduced, city]);
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      {city
        ? <Fallback onError={() => setWebgl(false)}><Suspense fallback={<Loading />}><CityPage /></Suspense></Fallback>
        : <ClassicView webgl={webgl} />}
      <Dossier />
      <Toast />
    </MotionConfig>
  );
}
