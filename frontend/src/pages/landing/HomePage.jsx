import { Link } from 'react-router-dom';
import { useState } from 'react';
import {
  ArrowRight, Package, Users, BarChart3, ShieldCheck, Zap, Layers,
  ChevronDown, Check,
} from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import TillRoll from '../../components/landing/TillRoll';

const WHY = [
  { icon: Zap, title: 'Built for the counter, not a boardroom', desc: 'Every screen is designed to be used one-handed, mid-rush, by someone who has never read a manual.' },
  { icon: Package, title: 'Stock that never lies', desc: 'Every sale deducts, every cancel restores, every manual change is logged. What the screen says is what\'s on the shelf.' },
  { icon: Users, title: 'Every sale has a name on it', desc: 'No shared logins, no guessing who processed what. Every team member has their own account and their own numbers.' },
  { icon: ShieldCheck, title: 'Hard stops where it matters', desc: 'Stock can\'t go negative. Staff can\'t attribute a sale to someone else. The system enforces the rules your spreadsheet couldn\'t.' },
];

const STEPS = [
  { n: '01', title: 'Register your business', desc: 'Create your account in under a minute — no sales call, no setup fee.' },
  { n: '02', title: 'Add your products', desc: 'Import your catalog via CSV or add items one by one, with stock levels and pricing.' },
  { n: '03', title: 'Invite your team', desc: 'Create a login for each staff member. Every sale they ring up is automatically theirs.' },
  { n: '04', title: 'Start selling', desc: 'Cash, UPI, or card — take payment, print the receipt, watch stock and reports update live.' },
];

const TESTIMONIALS = [
  { quote: 'We switched from three separate spreadsheets to Tillo in an afternoon. Stock counts finally match what\'s actually on the shelf.', name: 'Priya Nair', role: 'Owner, Corner Grocer' },
  { quote: 'Being able to see exactly which shift is driving revenue changed how we schedule staff. That alone paid for itself.', name: 'Daniel Ortiz', role: 'Manager, Roasted Coffee Co.' },
  { quote: 'The stock validation has saved us from overselling more times than I can count during peak hours.', name: 'Amelia Chen', role: 'Founder, Bloom & Co. Florist' },
];

const FAQS = [
  { q: 'Can I use Tillo without tracking inventory?', a: 'Yes. Stock tracking is opt-in per product — enable it for items you want counted, and leave it off for made-to-order items or services.' },
  { q: 'Can staff see each other\'s sales?', a: 'That\'s controlled by role. Owners and managers see the full picture; cashiers see their own performance by default.' },
  { q: 'What happens if I cancel an order?', a: 'Any stock that was deducted is automatically restored, and the change is logged — nothing is silently lost.' },
  { q: 'Is there a limit on staff accounts?', a: 'No. Add as many staff logins as your team needs — every plan includes unlimited users.' },
  { q: 'Can I export my data?', a: 'Yes — products, sales, and expense reports all export to CSV at any time. Your data is never locked in.' },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-ink/8 py-5">
      <button onClick={() => setOpen(v => !v)} className="w-full flex items-center justify-between text-left gap-4">
        <span className="font-medium text-ink">{q}</span>
        <ChevronDown className={`h-4 w-4 text-ink/40 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <p className="text-sm text-ink/55 mt-3 leading-relaxed max-w-2xl">{a}</p>}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--color-accent-dim),_transparent_60%)]" />
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 pb-24 grid lg:grid-cols-2 gap-14 items-center relative">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-dim text-accent-strong text-xs font-semibold mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Now with real-time stock sync
            </div>
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.08] text-ink mb-6">
              The point of sale<br />that keeps <span className="text-accent">an honest till.</span>
            </h1>
            <p className="text-lg text-ink/60 leading-relaxed max-w-lg mb-8">
              Tillo runs your counter, your stockroom, and your team's performance from one dashboard —
              built for shops and cafés that have outgrown a notebook, but don't need enterprise software.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/register" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-ink text-paper font-semibold hover:bg-ink/85 transition-colors shadow-lg shadow-ink/10">
                Start free trial <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/features" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-ink/15 text-ink font-semibold hover:bg-ink/5 transition-colors">
                See how it works
              </Link>
            </div>
            <p className="text-xs text-ink/40 mt-4">No credit card required · Free for your first 14 days</p>
          </div>
          <TillRoll />
        </div>
      </section>

      {/* Why choose us */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20">
        <div className="max-w-xl mb-12">
          <span className="text-xs font-semibold text-accent tracking-wider uppercase">Why Tillo</span>
          <h2 className="font-display font-bold text-3xl text-ink mt-2">Built to stop the small losses that add up</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-6">
          {WHY.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="p-6 rounded-2xl border border-ink/8 hover:border-accent/30 hover:shadow-md transition-all">
              <div className="h-11 w-11 rounded-xl bg-accent-dim flex items-center justify-center mb-4">
                <Icon className="h-5 w-5 text-accent-strong" />
              </div>
              <h3 className="font-display font-semibold text-ink mb-1.5">{title}</h3>
              <p className="text-sm text-ink/55 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-ink text-paper py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-xl mb-14">
            <span className="text-xs font-semibold text-accent tracking-wider uppercase">How it works</span>
            <h2 className="font-display font-bold text-3xl mt-2">From signup to your first sale, same day</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {STEPS.map((s, i) => (
              <div key={s.n} className="relative">
                <span className="font-mono-num text-sm text-accent font-semibold">{s.n}</span>
                <h3 className="font-display font-semibold text-lg mt-3 mb-2">{s.title}</h3>
                <p className="text-sm text-paper/55 leading-relaxed">{s.desc}</p>
                {i < STEPS.length - 1 && <div className="hidden md:block absolute top-2 -right-4 w-8 h-px bg-paper/15" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20">
        <div className="max-w-xl mb-12">
          <span className="text-xs font-semibold text-accent tracking-wider uppercase">Trusted by teams like yours</span>
          <h2 className="font-display font-bold text-3xl text-ink mt-2">What owners say after switching</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map(t => (
            <div key={t.name} className="p-6 rounded-2xl bg-paper-dim">
              <p className="text-sm text-ink/70 leading-relaxed mb-5">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-accent/20 flex items-center justify-center font-display font-semibold text-accent-strong text-sm">
                  {t.name.split(' ').map(w => w[0]).join('')}
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">{t.name}</p>
                  <p className="text-xs text-ink/45">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-5 sm:px-8 py-20 w-full">
        <div className="mb-8">
          <span className="text-xs font-semibold text-accent tracking-wider uppercase">FAQ</span>
          <h2 className="font-display font-bold text-3xl text-ink mt-2">Questions, answered</h2>
        </div>
        {FAQS.map(f => <FaqItem key={f.q} {...f} />)}
      </section>

      {/* CTA band */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20 w-full">
        <div className="rounded-3xl bg-gradient-to-br from-ink to-ink-soft px-8 py-14 text-center">
          <h2 className="font-display font-bold text-3xl text-paper mb-3">Ready to close an honest till tonight?</h2>
          <p className="text-paper/55 mb-7 max-w-md mx-auto">Set up your business and start ringing up sales in the next five minutes.</p>
          <Link to="/register" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-accent text-white font-semibold hover:bg-accent-strong transition-colors">
            Start free trial <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
