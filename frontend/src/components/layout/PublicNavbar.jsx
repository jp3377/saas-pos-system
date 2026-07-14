import { Link, NavLink } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X, Receipt } from 'lucide-react';

const LINKS = [
  { to: '/features', label: 'Features' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-paper/80 backdrop-blur-md border-b border-ink/8">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display font-bold text-lg text-ink">
          <span className="h-8 w-8 rounded-lg bg-ink flex items-center justify-center">
            <Receipt className="h-4 w-4 text-accent" strokeWidth={2.5} />
          </span>
          Tillo
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {LINKS.map(l => (
            <NavLink key={l.to} to={l.to}
              className={({ isActive }) => `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'text-ink' : 'text-ink/55 hover:text-ink'}`}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link to="/login" className="px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink transition-colors">Log in</Link>
          <Link to="/register" className="px-4 py-2.5 rounded-xl bg-ink text-paper text-sm font-semibold hover:bg-ink/85 transition-colors shadow-sm">
            Start free trial
          </Link>
        </div>

        <button className="md:hidden p-2 text-ink" onClick={() => setOpen(v => !v)}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-ink/8 bg-paper px-5 py-4 flex flex-col gap-1">
          {LINKS.map(l => (
            <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg text-sm font-medium text-ink/70 hover:bg-ink/5">
              {l.label}
            </NavLink>
          ))}
          <div className="h-px bg-ink/8 my-2" />
          <Link to="/login" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg text-sm font-medium text-ink/70 hover:bg-ink/5">Log in</Link>
          <Link to="/register" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg bg-ink text-paper text-sm font-semibold text-center mt-1">Start free trial</Link>
        </div>
      )}
    </header>
  );
}
