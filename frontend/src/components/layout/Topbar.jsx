import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, Sun, Moon, ChevronDown, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function Topbar({ onMenuClick }) {
  const { user, business, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-ink-soft/80 backdrop-blur-md border-b border-ink/8 flex items-center gap-4 px-4 sm:px-6">
      <button className="lg:hidden text-ink/60" onClick={onMenuClick}><Menu className="h-5 w-5" /></button>

      <div>
        <p className="font-display font-semibold text-sm text-ink leading-none">{business?.name}</p>
      </div>

      <div className="hidden md:flex flex-1 max-w-sm ml-4">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/30" />
          <input placeholder="Search..." className="w-full pl-9 pr-3 py-2 rounded-xl bg-paper-dim text-sm outline-none focus:ring-2 focus:ring-accent/20" />
        </div>
      </div>

      <div className="flex items-center gap-1.5 ml-auto">
        <button onClick={toggle} className="h-9 w-9 rounded-lg flex items-center justify-center text-ink/50 hover:bg-ink/5 hover:text-ink transition-colors">
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button className="h-9 w-9 rounded-lg flex items-center justify-center text-ink/50 hover:bg-ink/5 hover:text-ink transition-colors relative">
          <Bell className="h-4 w-4" />
          <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-danger" />
        </button>

        <div className="relative" ref={ref}>
          <button onClick={() => setMenuOpen(v => !v)} className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl hover:bg-ink/5 transition-colors">
            <span className="h-8 w-8 rounded-full flex items-center justify-center text-white font-semibold text-sm" style={{ background: user?.color || '#5b5fef' }}>
              {user?.emoji && user.emoji !== '👤' ? user.emoji : user?.name?.[0]?.toUpperCase()}
            </span>
            <span className="hidden sm:block text-left">
              <span className="block text-sm font-medium text-ink leading-none">{user?.name}</span>
              <span className="block text-[11px] text-ink/40 capitalize mt-0.5">{user?.role}</span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-ink/40" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-ink-soft rounded-xl shadow-lg border border-ink/8 py-1.5 animate-[modalIn_0.12s_ease-out]">
              <button onClick={() => { setMenuOpen(false); navigate('/dashboard/settings'); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink/70 hover:bg-ink/5">
                <UserIcon className="h-4 w-4" /> Profile settings
              </button>
              <div className="h-px bg-ink/8 my-1" />
              <button onClick={() => { logout(); navigate('/'); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-danger hover:bg-danger-dim">
                <LogOut className="h-4 w-4" /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
