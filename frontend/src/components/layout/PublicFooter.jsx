import { Link } from 'react-router-dom';
import { Receipt, Twitter, Linkedin, Github } from 'lucide-react';

const COLUMNS = [
  { title: 'Product', links: [['Features', '/features'], ['Pricing', '/pricing'], ['Log in', '/login'], ['Start free trial', '/register']] },
  { title: 'Company', links: [['About', '/about'], ['Contact', '/contact']] },
  { title: 'Legal', links: [['Privacy policy', '/contact'], ['Terms of service', '/contact']] },
];

export default function PublicFooter() {
  return (
    <footer className="border-t border-ink/8 bg-paper">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-2 md:grid-cols-5 gap-10">
        <div className="col-span-2">
          <Link to="/" className="flex items-center gap-2 font-display font-bold text-lg text-ink mb-3">
            <span className="h-8 w-8 rounded-lg bg-ink flex items-center justify-center">
              <Receipt className="h-4 w-4 text-accent" strokeWidth={2.5} />
            </span>
            Tillo
          </Link>
          <p className="text-sm text-ink/50 max-w-xs leading-relaxed">
            The point of sale system for teams who've outgrown a spreadsheet and a shoebox of receipts.
          </p>
          <div className="flex items-center gap-3 mt-5">
            {[Twitter, Linkedin, Github].map((Icon, i) => (
              <a key={i} href="#" className="h-9 w-9 rounded-lg bg-ink/5 flex items-center justify-center text-ink/40 hover:text-ink hover:bg-ink/10 transition-colors">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {COLUMNS.map(col => (
          <div key={col.title}>
            <h4 className="text-xs font-semibold text-ink/40 tracking-wider uppercase mb-3">{col.title}</h4>
            <ul className="space-y-2.5">
              {col.links.map(([label, to]) => (
                <li key={label}><Link to={to} className="text-sm text-ink/60 hover:text-ink transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ink/8 py-6">
        <p className="text-center text-xs text-ink/40">© {new Date().getFullYear()} Tillo. Built for businesses that never want to close the till short.</p>
      </div>
    </footer>
  );
}
