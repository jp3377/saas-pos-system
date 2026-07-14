import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import { Target, Users, TrendingUp } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />
      <section className="max-w-3xl mx-auto px-5 sm:px-8 pt-16 pb-14 text-center">
        <span className="text-xs font-semibold text-accent tracking-wider uppercase">About Tillo</span>
        <h1 className="font-display font-bold text-4xl text-ink mt-2">We got tired of watching good shops run on bad spreadsheets</h1>
        <p className="text-ink/60 mt-5 leading-relaxed">
          Tillo started as a point of sale built for a single café that had stock counts in one notebook,
          staff cash handovers in another, and no way to tell which shift was actually profitable.
          We rebuilt it as a proper multi-tenant platform so any business — not just the one it started with —
          could run its counter, its stockroom, and its team from one place.
        </p>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-8 pb-20 grid sm:grid-cols-3 gap-6">
        {[
          { icon: Target, title: 'Our focus', desc: 'Small and mid-size retail and hospitality teams who need real software without enterprise complexity or enterprise pricing.' },
          { icon: Users, title: 'Who it\'s for', desc: 'Owners who want to trust their numbers, and staff who want a checkout screen that doesn\'t fight them during a rush.' },
          { icon: TrendingUp, title: 'What we measure', desc: 'Whether stock counts match reality and whether every sale can be traced to the person who made it. Everything else follows from that.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="p-6 rounded-2xl bg-paper-dim">
            <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center mb-4 shadow-sm">
              <Icon className="h-5 w-5 text-accent-strong" />
            </div>
            <h3 className="font-display font-semibold text-ink mb-1.5">{title}</h3>
            <p className="text-sm text-ink/55 leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>
      <PublicFooter />
    </div>
  );
}
