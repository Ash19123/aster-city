/** The portfolio itself. The city panels and the classic view render these same components. */
import { FileText, Github, Linkedin, Mail } from './icons';
import { useState } from 'react';
import { achievements } from '../../data/achievements';
import type { LocationId } from '../../data/locations';
import { profile, ready } from '../../data/profile';
import { projects } from '../../data/projects';
import { skills } from '../../data/skills';
import { useStore } from '../../store/useStore';
import { discover, openDossier } from '../../systems/InteractionSystem';
import { Chips, List, Panel } from '../comic/Comic';
import { ContactForm } from '../ui/ContactForm';
import { Terminal } from '../ui/Terminal';
import { Cover } from './Dossier';

export function Links() {
  return (
    <div className="links">
      {profile.resume && <a className="btn btn-red" href={profile.resume} target="_blank" rel="noreferrer"><FileText size={17} aria-hidden />Resume</a>}
      <a className="btn btn-ink" href={profile.github} target="_blank" rel="noreferrer"><Github />GitHub</a>
      <a className="btn btn-blue" href={profile.linkedin} target="_blank" rel="noreferrer"><Linkedin />LinkedIn</a>
      <a className="btn" href={`mailto:${profile.email}`}><Mail size={17} aria-hidden />Email</a>
    </div>
  );
}

function About() {
  return (
    <>
      <div className="grid2">
        <Panel title={profile.name} tilt={-0.6}>
          {profile.about.map((p) => <p key={p}>{p}</p>)}
        </Panel>
        <div className="stack">
          <p className="bubble">I build things that start with a “what if?”</p>
          <Panel title="Interests" tone="yellow"><Chips items={profile.interests} /></Panel>
          <Panel title="Highlights" tone="white"><List items={['1st place (solo), Chakravyuha Hackathon, Dec 2025', 'Top performer, AI Engineering cohort, Semester 1']} /></Panel>
        </div>
      </div>
      <Links />
      <Panel title="Education" tone="white">
        <ol className="timeline">{profile.education.map((e) => <li key={e.school}><b>{e.school}</b><span>{e.detail}</span><i>{e.when}</i></li>)}</ol>
        <h4>Relevant coursework</h4><Chips items={profile.coursework} />
      </Panel>
      <Panel title="Leadership" tone="lavender">{profile.leadership.map((l) => <p key={l.role}><b>{l.role}.</b> {l.detail}</p>)}</Panel>
      <Panel title="Skills at a glance" tone="white"><Chips items={skills.flatMap((g) => g.items.map((s) => s.name))} /></Panel>
    </>
  );
}

function Hall({ hall, intro }: { hall: 'research' | 'workshop'; intro: string }) {
  return (
    <>
      <p className="lede">{intro}</p>
      <div className="covers">
        {projects.filter((p) => p.hall === hall).map((p) => <Cover key={p.id} project={p} issue={projects.indexOf(p) + 1} onOpen={() => openDossier(p.id)} />)}
      </div>
    </>
  );
}

function Security() {
  const related = projects.filter((p) => ['sentinel', 'reflex'].includes(p.id));
  return (
    <>
      <div className="grid2">
        <Panel title="What pulls me down here" tone="ink"><List items={profile.security.interests} /></Panel>
        <Panel title="Technical learning" tone="white"><List items={profile.security.learning} /></Panel>
      </div>
      <Terminal onSecret={() => discover('jokes', 'Developer joke unlocked in the terminal.')} />
      {ready(profile.security.assessments) && <Panel title="Authorised assessment work" tone="lavender"><p>{profile.security.assessments}</p></Panel>}
      <h4>Related files</h4>
      <div className="covers">{related.map((p) => <Cover key={p.id} project={p} issue={projects.indexOf(p) + 1} onOpen={() => openDossier(p.id)} />)}</div>
    </>
  );
}

function Skills() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <p className="lede">Ability cards. Pick one to see where it has been used. No made-up power levels.</p>
      {skills.map((g) => (
        <div key={g.group}>
          <h4>{g.group}</h4>
          <div className="cards">
            {g.items.map((s) => (
              <div key={s.name} className="card" style={{ '--c': g.color } as React.CSSProperties}>
                <button aria-expanded={open === s.name} onClick={() => setOpen(open === s.name ? null : s.name)}>
                  <b>{s.name}</b><small>{s.used?.length ? `${s.used.length} project${s.used.length > 1 ? 's' : ''}` : 'toolkit'}</small>
                </button>
                {open === s.name && (
                  <div className="card-body">
                    {s.used?.length
                      ? s.used.map((id) => <button key={id} onClick={() => openDossier(id)}>{projects.find((p) => p.id === id)?.title} →</button>)
                      : <p>No portfolio project linked yet.</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

function Achievements() {
  const [open, setOpen] = useState<string>(achievements[0].id);
  const a = achievements.find((x) => x.id === open)!;
  return (
    <>
      <div className="trophies">
        {achievements.filter((x) => x.kind !== 'Placeholder').map((x) => (
          <button key={x.id} aria-pressed={x.id === open} onClick={() => setOpen(x.id)}>
            <span aria-hidden>{x.icon}</span>{x.title}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <Panel title={a.title} tone="yellow">
          <p><b>{a.kind}</b>{ready(a.date) && ` · ${a.date}`}</p>
          <p>{a.context}</p>
        </Panel>
      </div>
    </>
  );
}

function Constellation() {
  const badges = useStore((s) => s.badges);
  const stars = projects.map((p, i) => {
    const a = (i / projects.length) * Math.PI * 2, r = i % 2 ? 62 : 90;
    return { p, x: 200 + Math.cos(a) * r * 1.8, y: 110 + Math.sin(a) * r };
  });
  const lit = stars.filter((s) => badges.includes(s.p.id));
  return (
    <figure className="constellation">
      <svg viewBox="0 0 400 220" role="img" aria-label={`Project constellation: ${lit.length} of ${projects.length} stars lit`}>
        {lit.length > 1 && <polygon points={lit.map((s) => `${s.x},${s.y}`).join(' ')} />}
        {stars.map((s) => (
          <g key={s.p.id} className={badges.includes(s.p.id) ? 'lit' : ''}>
            <circle cx={s.x} cy={s.y} r={5} />
            <text x={s.x} y={s.y + 17}>{badges.includes(s.p.id) ? s.p.title : '?'}</text>
          </g>
        ))}
      </svg>
      <figcaption>Open project dossiers to connect the constellation ({lit.length}/{projects.length}).</figcaption>
    </figure>
  );
}

function Future() {
  return (
    <>
      <p className="lede">Ambitious, but honest. Some pages are still blank on purpose.</p>
      <div className="grid2">
        {Object.entries(profile.future).map(([k, v], i) => (
          <Panel key={k} title={k} tone={(['white', 'yellow', 'lavender'] as const)[i % 3]} tilt={i % 2 ? 0.5 : -0.5}><List items={v} /></Panel>
        ))}
      </div>
      <Constellation />
    </>
  );
}

function Contact() {
  return (
    <>
      <p className="bubble">Got an interesting idea? Let's build something.</p>
      <Links />
      <p>{profile.email} · {profile.location}</p>
      <ContactForm />
    </>
  );
}

export function Section({ id }: { id: LocationId }) {
  switch (id) {
    case 'about': return <About />;
    case 'research': return <Hall hall="research" intro="Research dossiers: motivation, method, status and what is still unknown." />;
    case 'workshop': return <Hall hall="workshop" intro="Things on the workbench. Pick a cover to read the issue." />;
    case 'underground': return <Security />;
    case 'skills': return <Skills />;
    case 'achievements': return <Achievements />;
    case 'future': return <Future />;
    case 'contact': return <Contact />;
  }
}
