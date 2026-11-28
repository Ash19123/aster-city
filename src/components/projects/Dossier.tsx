import { ExternalLink } from 'lucide-react';
import { projects, type Project } from '../../data/projects';
import { ready } from '../../data/profile';
import { useStore } from '../../store/useStore';
import { Chips, Dialog, List, Panel } from '../comic/Comic';

export function Cover({ project: p, issue, onOpen }: { project: Project; issue: number; onOpen: () => void }) {
  const have = useStore((s) => s.badges.includes(p.id));
  return (
    <button className="cover" style={{ '--c': p.color } as React.CSSProperties} onClick={onOpen} aria-label={`Open dossier: ${p.title}`}>
      <span className="cover-top"><b>ASTER FILES</b><i>#{String(issue).padStart(2, '0')}</i></span>
      <span className="cover-title">{p.title}</span>
      <span className="cover-line">{p.oneLine}</span>
      <span className="cover-foot">{p.category}</span>
      {have && <span className="cover-badge" title="Badge collected">★</span>}
    </button>
  );
}

export function DossierBody({ project: p }: { project: Project }) {
  const architecture = p.architecture.filter(ready), challenges = p.challenges.filter(ready), results = p.results.filter(ready);
  const notes = p.extra?.filter((e) => ready(e.value)) ?? [];
  return (
    <div className="dossier">
      <header style={{ background: p.color }}>
        <p>{p.category}</p>
        <h2>{p.title}</h2>
        <p className="one">{p.oneLine}</p>
      </header>
      {ready(p.status) && <p className="status"><b>Status:</b> {p.status}</p>}
      <div className="grid2">
        <Panel title="The problem"><p>{p.problem}</p></Panel>
        {ready(p.motivation) && <Panel title="Motivation" tone="yellow"><p>{p.motivation}</p></Panel>}
      </div>
      <Panel title="Technologies" tone="white"><Chips items={p.tech} /></Panel>
      <div className="grid2">
        {architecture.length > 0 && <Panel title="Architecture"><ol className="flow">{architecture.map((a) => <li key={a}>{a}</li>)}</ol></Panel>}
        <Panel title="Implementation" tone="white"><List items={p.implementation} /></Panel>
      </div>
      <div className="grid2">
        {challenges.length > 0 && <Panel title="Challenges and limits" tone="lavender"><List items={challenges} /></Panel>}
        {results.length > 0 && <Panel title="Results" tone="white"><List items={results} /></Panel>}
      </div>
      {p.shots.length > 0 && (
        <Panel title="Screenshots and demos" tone="white">
          {p.shots.map((s) => <figure key={s.src}><img src={s.src} alt={s.alt} loading="lazy" /><figcaption>{s.alt}</figcaption></figure>)}
        </Panel>
      )}
      {notes.length > 0 && <Panel title="Case notes"><dl>{notes.map((e) => <div key={e.label}><dt>{e.label}</dt><dd>{e.value}</dd></div>)}</dl></Panel>}
      <div className="links">
        {p.github && <a className="btn btn-ink" href={p.github} target="_blank" rel="noreferrer">GitHub repository <ExternalLink size={16} aria-hidden /></a>}
        {p.demo && <a className="btn btn-red" href={p.demo} target="_blank" rel="noreferrer">Live demo <ExternalLink size={16} aria-hidden /></a>}
        {p.docs?.map((d) => <a key={d.url} className="btn" href={d.url} target="_blank" rel="noreferrer">{d.label} <ExternalLink size={16} aria-hidden /></a>)}
      </div>
    </div>
  );
}

export function Dossier() {
  const id = useStore((s) => s.dossier);
  const project = projects.find((p) => p.id === id);
  if (!project) return null;
  return (
    <Dialog key={project.id} label={`${project.title} dossier`} onClose={() => useStore.getState().set({ dossier: null })} className="sheet-wide">
      <DossierBody project={project} />
    </Dialog>
  );
}
