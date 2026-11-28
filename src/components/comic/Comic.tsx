import { useEffect, useRef, type ReactNode } from 'react';
import { ready } from '../../data/profile';

export function Panel({ title, tilt = 0, tone = 'cream', children, className = '' }: { title?: string; tilt?: number; tone?: 'cream' | 'white' | 'ink' | 'yellow' | 'lavender'; children: ReactNode; className?: string }) {
  return (
    <section className={`panel panel-${tone} ${className}`} style={{ rotate: `${tilt}deg` }}>
      {title && <h3 className="caption">{title}</h3>}
      {children}
    </section>
  );
}

export function List({ items }: { items: string[] }) {
  return <ul className="bullets">{items.filter(ready).map((i) => <li key={i}>{i}</li>)}</ul>;
}

export const Chips = ({ items }: { items: string[] }) => <ul className="chips">{items.map((i) => <li key={i}>{i}</li>)}</ul>;

/** Accessible full-screen dialog: focus moves in, Tab stays in, focus returns on close. */
export function Dialog({ label, onClose, children, className = '' }: { label: string; onClose: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => before?.focus?.();
  }, []);
  return (
    <div className="scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className={`sheet ${className}`}
        onKeyDown={(e) => {
          if (e.key === 'Escape') { e.stopPropagation(); onClose(); return; }
          if (e.key !== 'Tab') return;
          const f = ref.current!.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, textarea, [tabindex="0"]');
          if (!f.length) return;
          const first = f[0], last = f[f.length - 1], at = document.activeElement;
          if (e.shiftKey && (at === first || at === ref.current)) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
        }}>
        <button className="close" onClick={onClose} aria-label="Close">✕</button>
        {children}
      </div>
    </div>
  );
}
