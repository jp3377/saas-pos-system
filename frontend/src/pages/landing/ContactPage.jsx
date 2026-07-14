import { useState } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import Button from '../../components/ui/Button';
import { Label, Input, Textarea } from '../../components/ui/Input';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('All fields are required.');
      return;
    }
    setError('');
    // No contact-form backend endpoint exists yet — this opens the user's mail client as a working fallback.
    // Wire this to a real endpoint (e.g. POST /api/contact -> email service) before relying on it in production.
    window.location.href = `mailto:hello@tillo.app?subject=${encodeURIComponent('Message from ' + form.name)}&body=${encodeURIComponent(form.message + '\n\n' + form.email)}`;
    setSent(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />
      <section className="max-w-5xl mx-auto px-5 sm:px-8 py-16 grid md:grid-cols-2 gap-12 w-full">
        <div>
          <span className="text-xs font-semibold text-accent tracking-wider uppercase">Contact</span>
          <h1 className="font-display font-bold text-4xl text-ink mt-2 mb-4">Talk to us</h1>
          <p className="text-ink/55 leading-relaxed mb-8">
            Questions about pricing, a multi-location rollout, or migrating your existing catalog — reach out and we'll get back to you within a day.
          </p>
          <div className="space-y-4">
            {[
              [Mail, 'hello@tillo.app'],
              [Phone, '+1 (555) 010-0199'],
              [MapPin, 'Remote-first, worldwide'],
            ].map(([Icon, text]) => (
              <div key={text} className="flex items-center gap-3 text-sm text-ink/65">
                <div className="h-9 w-9 rounded-lg bg-accent-dim flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4 text-accent-strong" />
                </div>
                {text}
              </div>
            ))}
          </div>
        </div>

        <div className="p-7 rounded-2xl border border-ink/8 bg-white">
          {sent ? (
            <div className="flex flex-col items-center text-center py-10">
              <CheckCircle2 className="h-10 w-10 text-success mb-3" />
              <h3 className="font-display font-semibold text-ink mb-1">Your mail app should be open</h3>
              <p className="text-sm text-ink/55">Send the message and we'll reply within a day.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <Label>Your name</Label>
                <Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Jamie Rivera" />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="jamie@yourshop.com" />
              </div>
              <div>
                <Label>Message</Label>
                <Textarea rows={5} value={form.message} onChange={e => set('message', e.target.value)} placeholder="Tell us about your business..." />
              </div>
              {error && <p className="text-sm text-danger">{error}</p>}
              <Button type="submit" className="w-full">
                Send message <Send className="h-4 w-4" />
              </Button>
            </form>
          )}
        </div>
      </section>
      <PublicFooter />
    </div>
  );
}
