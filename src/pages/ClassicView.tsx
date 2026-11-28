/** The whole portfolio as an ordinary page: no 3D, no game, same content. */
import { locations } from '../data/locations';
import { profile } from '../data/profile';
import { useStore } from '../store/useStore';
import { Links, Section } from '../components/projects/Sections';

export default function ClassicView({ webgl }: { webgl: boolean }) {
  const reduced = useStore((s) => s.reduced);
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  return (
    <div className="classic">
      <a className="skip-link" href="#content" onClick={(e) => { e.preventDefault(); document.getElementById('content')?.focus(); }}>Skip to content</a>
      <nav aria-label="Sections">
        <b>AASRITHA</b>
        <div>{locations.map((l) => <button key={l.id} onClick={() => jump(l.id)}>{l.short}</button>)}</div>
        {webgl && <button className="btn btn-yellow" onClick={() => useStore.getState().set({ view: 'city' })}>Enter the 3D city</button>}
      </nav>
      {!webgl && <p className="notice banner">3D graphics (WebGL) are not available in this browser, so here is the full portfolio as a page.</p>}
      <header className="hero">
        <p className="kicker">{profile.motto}</p>
        <h1>{profile.headline}</h1>
        <p>{profile.name} · {profile.degree}</p>
        <p>{profile.university}</p>
        <Links />
      </header>
      <main id="content" tabIndex={-1}>
        {locations.map((l, i) => (
          <article key={l.id} id={l.id} aria-labelledby={`h-${l.id}`}>
            <header className="location-head" style={{ background: l.color }}>
              <p>Page {i + 1} · {l.name}</p>
              <h2 id={`h-${l.id}`}>{l.title}</h2>
            </header>
            <div className="body"><Section id={l.id} /></div>
          </article>
        ))}
      </main>
      <footer>{profile.tagline}</footer>
    </div>
  );
}
