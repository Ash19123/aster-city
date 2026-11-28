/** A pretend terminal: it only looks up portfolio text. Nothing is executed or sent anywhere. */
import { useEffect, useRef, useState } from 'react';
import { achievements } from '../../data/achievements';
import { profile, ready } from '../../data/profile';
import { projects } from '../../data/projects';
import { skills } from '../../data/skills';

const commands: Record<string, () => string[]> = {
  help: () => ['Commands: help, about, projects, skills, research, awards, contact, clear', 'Some commands are not listed. Curiosity is allowed.'],
  about: () => [profile.name, profile.degree, profile.university, ...profile.about.slice(0, 2)],
  projects: () => [...projects.map((p) => `${p.id.padEnd(14)} ${p.oneLine}`), 'Type "open <id>" for details.'],
  skills: () => skills.map((g) => `${g.group}: ${g.items.map((s) => s.name).join(', ')}`),
  research: () => projects.filter((p) => p.hall === 'research').map((p) => [p.title, p.status].filter(ready).join(': ')),
  awards: () => achievements.filter((a) => a.kind !== 'Placeholder').map((a) => (ready(a.date) ? `${a.title} (${a.date})` : a.title)),
  contact: () => [`email    ${profile.email}`, `github   ${profile.github}`, `linkedin ${profile.linkedin}`],
  whoami: () => ['visitor. (The hero is busy.)'],
  coffee: () => ['Another experiment. Another questionable amount of coffee.'],
  bug: () => ['Plot twist: It was a Python bug.'],
  villain: () => ['404: Villain not found.'],
  sudo: () => ['Nice try. This terminal has exactly zero powers.'],
  status: () => ['Research progress: Still investigating.'],
};

export function Terminal({ onSecret }: { onSecret?: (cmd: string) => void }) {
  const [lines, setLines] = useState<string[]>(['ASTER-NET v1.0  (portfolio lookup only)', 'Type "help" to begin.']);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const out = useRef<HTMLDivElement>(null);
  useEffect(() => { out.current?.scrollTo(0, out.current.scrollHeight); }, [lines]);

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    const h = [...history, cmd];
    setHistory(h);
    setCursor(h.length);
    if (cmd === 'clear') return setLines([]);
    let reply: string[];
    if (cmd.startsWith('open ')) {
      const p = projects.find((x) => x.id === cmd.slice(5).trim());
      reply = p ? [p.title, p.oneLine, ...(ready(p.status) ? [`Status: ${p.status}`] : []), `Tech: ${p.tech.join(', ')}`, ...(p.github ? [p.github] : [])] : ['No such project. Try "projects".'];
    } else reply = Object.hasOwn(commands, cmd) ? commands[cmd]() : [`Unknown command: ${cmd.slice(0, 40)}. Try "help".`];
    if (['coffee', 'bug', 'villain', 'sudo', 'status'].includes(cmd)) onSecret?.(cmd);
    setLines((l) => [...l, `visitor@aster:~$ ${cmd}`, ...reply].slice(-80));
  };

  return (
    <div className="terminal">
      <div ref={out} className="terminal-out" role="log" aria-live="polite" tabIndex={0} aria-label="Terminal output">
        {lines.map((l, i) => <div key={i}>{l}</div>)}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); run(value); setValue(''); }}>
        <label htmlFor="term">visitor@aster:~$</label>
        <input id="term" value={value} autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={80}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
            e.preventDefault();
            const c = Math.min(history.length, Math.max(0, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
            setCursor(c);
            setValue(history[c] ?? '');
          }} />
      </form>
      <div className="terminal-keys">
        {['help', 'projects', 'skills', 'contact'].map((c) => <button key={c} type="button" onClick={() => run(c)}>{c}</button>)}
      </div>
    </div>
  );
}
