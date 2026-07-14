import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingCart, Package, Tags, Users, UserSquare2,
  Wallet, FileBarChart, Settings, Receipt, X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/pos', label: 'Sales (POS)', icon: ShoppingCart },
  { to: '/dashboard/products', label: 'Products', icon: Package },
  { to: '/dashboard/categories', label: 'Categories', icon: Tags },
  { to: '/dashboard/customers', label: 'Customers', icon: UserSquare2 },
  { to: '/dashboard/staff', label: 'Staff', icon: Users, ownerOnly: true },
  { to: '/dashboard/expenses', label: 'Expenses', icon: Wallet },
  { to: '/dashboard/reports', label: 'Reports', icon: FileBarChart },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  const { isOwner } = useAuth();
  const items = NAV.filter(n => !n.ownerOnly || isOwner);

  return (
    <>
      {open && <div className="lg:hidden fixed inset-0 bg-ink/50 z-40" onClick={onClose} />}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-ink text-paper flex flex-col z-50 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-16 flex items-center justify-between px-5 shrink-0">
          <div className="flex items-center gap-2 font-display font-bold text-lg">
            <span className="h-8 w-8 rounded-lg bg-paper flex items-center justify-center">
              <Receipt className="h-4 w-4 text-ink" strokeWidth={2.5} />
            </span>
            Tillo
          </div>
          <button className="lg:hidden text-paper/60" onClick={onClose}><X className="h-5 w-5" /></button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to} to={to} end={end} onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? 'bg-accent text-white' : 'text-paper/60 hover:bg-white/5 hover:text-paper'
                }`
              }
            >
              <Icon className="h-[18px] w-[18px]" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 text-xs text-paper/30 border-t border-white/5">
          Tillo POS · v1.0
        </div>
      </aside>
    </>
  );
}
