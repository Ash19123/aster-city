/** Sends through the configured form service. Without one, it says so and never claims success. */
import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { profile } from '../../data/profile';
import { sfx } from '../../systems/audio';

const endpoint = (import.meta.env.VITE_FORM_ENDPOINT as string | undefined)?.trim();
const accessKey = (import.meta.env.VITE_FORM_ACCESS_KEY as string | undefined)?.trim();

const schema = z.object({
  name: z.string().trim().min(2, 'Please tell me your name.').max(80),
  email: z.email('That email address does not look right.'),
  message: z.string().trim().min(10, 'A few more words, please (10 or more).').max(3000),
  company: z.string().max(0).optional(), // Honeypot for bots.
});
type Values = z.infer<typeof schema>;

export function ContactForm() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });
  const [state, setState] = useState<'idle' | 'sent' | 'mail' | 'failed'>('idle');

  const submit = async (v: Values) => {
    setState('idle');
    if (!endpoint) {
      const body = `${v.message}\n\nFrom: ${v.name} <${v.email}>`;
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`Hello from ${v.name}`)}&body=${encodeURIComponent(body)}`;
      return setState('mail');
    }
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: v.name, email: v.email, message: v.message, ...(accessKey && { access_key: accessKey }) }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || data?.success === false) throw new Error('rejected');
      sfx.send();
      reset();
      setState('sent');
    } catch {
      setState('failed');
    }
  };

  const field = (name: 'name' | 'email' | 'message', label: string) => (
    <div className="field">
      <label htmlFor={`f-${name}`}>{label}</label>
      {name === 'message'
        ? <textarea id={`f-${name}`} rows={4} aria-invalid={!!errors[name]} aria-describedby={`e-${name}`} {...register(name)} />
        : <input id={`f-${name}`} type={name === 'email' ? 'email' : 'text'} autoComplete={name} aria-invalid={!!errors[name]} aria-describedby={`e-${name}`} {...register(name)} />}
      <p id={`e-${name}`} className="error" role="alert">{errors[name]?.message}</p>
    </div>
  );

  return (
    <form className="contact-form" onSubmit={handleSubmit(submit)} noValidate>
      {!endpoint && (
        <p className="notice">No message service is connected yet, so this button opens your email app with the message filled in.</p>
      )}
      {field('name', 'Your name')}
      {field('email', 'Your email')}
      {field('message', 'Your idea')}
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="honeypot" {...register('company')} />
      <button className="btn btn-red" disabled={isSubmitting}><Send size={18} aria-hidden />{isSubmitting ? 'Sending…' : endpoint ? 'Send message' : 'Open in email app'}</button>
      <div aria-live="polite">
        {state === 'sent' && <div className="delivery"><span className="plane">✉️</span><strong>DELIVERED!</strong> Your message is on its way.</div>}
        {state === 'mail' && <p className="notice">Your email app should open now. Nothing has been sent by this site; press send there. If nothing opened, write to {profile.email}.</p>}
        {state === 'failed' && <p className="error">The message was not sent. Please try again, or email {profile.email} directly.</p>}
      </div>
    </form>
  );
}
