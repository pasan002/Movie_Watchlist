import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Film,
  Bookmark,
  CheckCircle2,
  Heart,
  BarChart3,
  Plus,
  Menu,
  X,
  Clapperboard,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/movies', label: 'All movies', icon: Film },
  { to: '/watchlist', label: 'Watchlist', icon: Bookmark },
  { to: '/watched', label: 'Watched', icon: CheckCircle2 },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/statistics', label: 'Statistics', icon: BarChart3 },
];

export default function Layout({ children, onAddMovie }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-[#E50914]/15 text-[#E50914] border border-[#E50914]/30'
        : 'text-gray-300 hover:bg-[#243044] hover:text-white border border-transparent'
    }`;

  return (
    <div className="min-h-screen bg-[#101827] text-[#F9FAFB]">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-gray-800 bg-[#101827]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
              className="rounded-lg p-2 text-gray-300 hover:bg-[#243044] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <NavLink to="/" className="flex items-center gap-2.5 font-extrabold tracking-wide">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E50914] text-white">
                <Clapperboard className="h-4 w-4" />
              </span>
              <span className="text-sm sm:text-base">MOVIE WATCHLIST</span>
            </NavLink>
          </div>

          <button
            type="button"
            onClick={onAddMovie}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E50914] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#f6121d]"
          >
            <Plus className="h-4 w-4" />
            <span>Add movie</span>
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Desktop Sidebar */}
        <aside className="hidden w-56 shrink-0 lg:block">
          <nav className="sticky top-24 space-y-1.5" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div
              className="fixed inset-0 bg-black/60"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="fixed inset-y-0 left-0 z-50 w-64 border-r border-gray-800 bg-[#101827] p-4">
              <div className="mb-6 flex items-center justify-between">
                <span className="font-extrabold tracking-wide text-white">MOVIE WATCHLIST</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-[#243044]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="space-y-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileOpen(false)}
                      className={navLinkClass}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
