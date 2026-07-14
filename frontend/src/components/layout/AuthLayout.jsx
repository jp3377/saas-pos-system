import { Link } from 'react-router-dom';
import { Receipt } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-[42%] bg-ink flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(91,95,239,0.25),_transparent_60%)]" />
        <Link to="/" className="flex items-center gap-2 font-display font-bold text-lg text-paper relative">
          <span className="h-8 w-8 rounded-lg bg-paper flex items-center justify-center">
            <Receipt className="h-4 w-4 text-ink" strokeWidth={2.5} />
          </span>
          Tillo
        </Link>
        <div className="relative">
          <p className="font-display text-2xl font-semibold text-paper leading-snug mb-4">
            "Stock counts that finally match what's actually on the shelf."
          </p>
          <p className="text-sm text-paper/50">Priya Nair, Owner — Corner Grocer</p>
        </div>
        <p className="text-xs text-paper/35 relative">© {new Date().getFullYear()} Tillo. All rights reserved.</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <Link to="/" className="lg:hidden flex items-center gap-2 font-display font-bold text-lg text-ink mb-10">
            <span className="h-8 w-8 rounded-lg bg-ink flex items-center justify-center">
              <Receipt className="h-4 w-4 text-accent" strokeWidth={2.5} />
            </span>
            Tillo
          </Link>
          <h1 className="font-display font-bold text-2xl text-ink mb-1.5">{title}</h1>
          <p className="text-sm text-ink/50 mb-8">{subtitle}</p>
          {children}
          {footer && <div className="mt-6 text-center text-sm text-ink/55">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
