import { Link } from 'react-router-dom';
import { ShoppingCart, Package, Users, BarChart3, UserSquare2, Receipt, Settings, ArrowRight } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';

const MODULES = [
  {
    icon: ShoppingCart, title: 'Point of Sale',
    desc: 'A checkout screen fast enough for a lunch rush.',
    points: ['Product grid with search, categories, and barcode entry', 'Cash, UPI, and card payment', 'Hard stock validation — no overselling, ever', 'Receipt printing on order completion'],
  },
  {
    icon: Package, title: 'Inventory',
    desc: 'Stock counts that match the shelf, not the spreadsheet.',
    points: ['Per-product stock tracking, opt-in', 'Low-stock alerts with a configurable threshold', 'Full stock history — every sale, cancel, and manual adjustment logged', 'CSV import and export for your whole catalog'],
  },
  {
    icon: Users, title: 'Staff & Roles',
    desc: 'Every login is a person, every sale has an owner.',
    points: ['Owner-created staff accounts — no open registration', 'Owner, manager, and cashier roles', 'Sales automatically attributed to whoever is logged in', 'Deactivate access instantly without losing history'],
  },
  {
    icon: UserSquare2, title: 'Customers',
    desc: 'Know who keeps coming back.',
    points: ['Searchable customer directory', 'Full purchase history per customer', 'Total lifetime spend at a glance', 'Loyalty points tracking'],
  },
  {
    icon: BarChart3, title: 'Reports',
    desc: 'The numbers you need before month-end, not after.',
    points: ['Sales, inventory, product, staff, expense, and profit reports', 'Date-range filtering on every report', 'CSV export for anything you need in a spreadsheet', 'Cost-of-goods-sold and net profit calculated automatically'],
  },
  {
    icon: Settings, title: 'Settings',
    desc: 'Configured for how your business actually runs.',
    points: ['Your own product and expense categories — nothing hardcoded', 'GST / tax rate configuration', 'Receipt paper width and business details', 'Light and dark mode'],
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 pb-8 text-center">
        <span className="text-xs font-semibold text-accent tracking-wider uppercase">Features</span>
        <h1 className="font-display font-bold text-4xl text-ink mt-2 max-w-2xl mx-auto">Everything the counter and the back office both need</h1>
        <p className="text-ink/55 mt-4 max-w-xl mx-auto">One system, not six disconnected tools duct-taped together.</p>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-12 grid md:grid-cols-2 gap-6">
        {MODULES.map(({ icon: Icon, title, desc, points }) => (
          <div key={title} className="p-7 rounded-2xl border border-ink/8 hover:border-accent/30 hover:shadow-md transition-all">
            <div className="h-11 w-11 rounded-xl bg-accent-dim flex items-center justify-center mb-4">
              <Icon className="h-5 w-5 text-accent-strong" />
            </div>
            <h3 className="font-display font-semibold text-lg text-ink">{title}</h3>
            <p className="text-sm text-ink/50 mb-4">{desc}</p>
            <ul className="space-y-2">
              {points.map(p => (
                <li key={p} className="flex items-start gap-2 text-sm text-ink/65">
                  <Receipt className="h-3.5 w-3.5 mt-1 text-accent shrink-0" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20 text-center">
        <Link to="/register" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-ink text-paper font-semibold hover:bg-ink/85 transition-colors">
          Try it on your own catalog <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
      <PublicFooter />
    </div>
  );
}
