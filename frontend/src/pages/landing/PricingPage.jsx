import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';

const PLANS = [
  {
    name: 'Starter', price: '0', period: 'free for 14 days',
    desc: 'Try the whole system before you commit.',
    features: ['1 business location', 'Up to 3 staff accounts', 'Unlimited products', 'Core POS & inventory', 'CSV export'],
    cta: 'Start free trial', highlight: false,
  },
  {
    name: 'Growth', price: '29', period: 'per month',
    desc: 'For a single location doing steady volume.',
    features: ['1 business location', 'Unlimited staff accounts', 'Unlimited products', 'Full reports suite', 'Customer management', 'Priority email support'],
    cta: 'Start free trial', highlight: true,
  },
  {
    name: 'Multi-location', price: '79', period: 'per month',
    desc: 'For teams running more than one till.',
    features: ['Unlimited locations', 'Unlimited staff accounts', 'Consolidated reporting', 'Role-based access control', 'Dedicated onboarding call'],
    cta: 'Talk to us', highlight: false,
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 pb-12 text-center">
        <span className="text-xs font-semibold text-accent tracking-wider uppercase">Pricing</span>
        <h1 className="font-display font-bold text-4xl text-ink mt-2">Simple pricing, no per-transaction fees</h1>
        <p className="text-ink/55 mt-4 max-w-lg mx-auto">Every plan includes the full stock validation and staff attribution engine — those aren't upsells.</p>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20 grid md:grid-cols-3 gap-6 items-start">
        {PLANS.map(p => (
          <div key={p.name} className={`rounded-2xl p-8 border ${p.highlight ? 'border-accent bg-ink text-paper shadow-xl scale-[1.03]' : 'border-ink/8 bg-white'}`}>
            {p.highlight && <span className="inline-block px-2.5 py-1 rounded-full bg-accent text-white text-[10px] font-bold tracking-wide uppercase mb-3">Most popular</span>}
            <h3 className={`font-display font-semibold text-lg ${p.highlight ? 'text-paper' : 'text-ink'}`}>{p.name}</h3>
            <p className={`text-sm mt-1 mb-5 ${p.highlight ? 'text-paper/55' : 'text-ink/50'}`}>{p.desc}</p>
            <div className="flex items-baseline gap-1 mb-6">
              <span className={`font-display font-bold text-4xl ${p.highlight ? 'text-paper' : 'text-ink'}`}>${p.price}</span>
              <span className={`text-sm ${p.highlight ? 'text-paper/45' : 'text-ink/40'}`}>/{p.period}</span>
            </div>
            <Link to="/register" className={`block text-center px-5 py-3 rounded-xl font-semibold text-sm mb-6 transition-colors ${p.highlight ? 'bg-accent text-white hover:bg-accent-strong' : 'bg-ink text-paper hover:bg-ink/85'}`}>
              {p.cta}
            </Link>
            <ul className="space-y-2.5">
              {p.features.map(f => (
                <li key={f} className={`flex items-start gap-2 text-sm ${p.highlight ? 'text-paper/75' : 'text-ink/65'}`}>
                  <Check className={`h-4 w-4 mt-0.5 shrink-0 ${p.highlight ? 'text-accent' : 'text-accent-strong'}`} />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <PublicFooter />
    </div>
  );
}
