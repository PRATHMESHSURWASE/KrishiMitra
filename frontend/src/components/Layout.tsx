import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sprout,
  LayoutDashboard,
  TrendingUp,
  Store,
  CloudSun,
  Microscope,
  FlaskConical,
  MessageSquareText,
  Landmark,
  CalendarDays,
  Wallet,
  Users,
  MapPin,
  Globe,
  UserCircle,
  Menu,
  X,
  LogOut,
  WifiOff,
  Compass,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, LangCode, t } from '../i18n/translations';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, language, setLanguage, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const navItems = [
    { to: '/dashboard', label: t(language, 'dashboard'), icon: LayoutDashboard },
    { to: '/profit-optimizer', label: t(language, 'optimizer'), icon: TrendingUp, highlight: true },
    { to: '/mandi', label: t(language, 'mandi'), icon: Store },
    { to: '/crops', label: t(language, 'crops'), icon: Sprout },
    { to: '/soil', label: t(language, 'soil'), icon: FlaskConical },
    { to: '/disease', label: t(language, 'disease'), icon: Microscope },
    { to: '/weather', label: t(language, 'weather'), icon: CloudSun },
    { to: '/land-intelligence', label: t(language, 'land'), icon: Compass },
    { to: '/assistant', label: t(language, 'assistant'), icon: MessageSquareText },
    { to: '/schemes', label: t(language, 'schemes'), icon: Landmark },
    { to: '/calendar', label: t(language, 'calendar'), icon: CalendarDays },
    { to: '/expenses', label: t(language, 'expenses'), icon: Wallet },
    { to: '/community', label: t(language, 'community'), icon: Users },
    { to: '/services', label: t(language, 'services'), icon: MapPin },
    { to: '/profile', label: t(language, 'profile'), icon: UserCircle },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-forest-100">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl text-forest-700 hover:bg-forest-50"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <Link to="/dashboard" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-forest-700 text-white flex items-center justify-center shadow-sm">
                <Sprout className="w-5 h-5" />
              </div>
              <div>
                <span className="font-display font-bold text-lg text-forest-800 tracking-tight block leading-none">
                  KrishiMitra
                </span>
                <span className="text-[11px] text-gray-500 hidden sm:block">
                  {t(language, 'tagline')}
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            {!isOnline && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-medium">
                <WifiOff className="w-3.5 h-3.5" />
                Offline Cache Mode
              </span>
            )}

            <div className="flex items-center gap-1.5 bg-forest-50 border border-forest-100 rounded-xl px-2.5 py-1.5">
              <Globe className="w-4 h-4 text-forest-700" />
              <select
                aria-label="Select preferred language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LangCode)}
                className="bg-transparent text-sm font-medium text-forest-900 focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native}
                  </option>
                ))}
              </select>
            </div>

            {user && (
              <button
                onClick={handleLogout}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium text-gray-600 hover:text-rose-700 hover:bg-rose-50 transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 border-r border-forest-100 bg-white/70 p-4">
          <nav className="space-y-1 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? 'bg-forest-700 text-white shadow-sm'
                        : item.highlight
                        ? 'bg-harvest-100/70 text-forest-900 hover:bg-harvest-100'
                        : 'text-gray-700 hover:bg-forest-50 hover:text-forest-800'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Slide-down Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-16 z-30 bg-black/30" onClick={() => setMobileMenuOpen(false)}>
            <div
              className="bg-white w-72 h-full p-4 overflow-y-auto shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                          isActive ? 'bg-forest-700 text-white' : 'text-gray-700 hover:bg-forest-50'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
                {user && (
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-700 hover:bg-rose-50 mt-3"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 pb-24 lg:pb-8">{children}</main>
      </div>

      {/* Mobile Bottom Quick Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-forest-100 px-2 py-1.5 flex justify-around">
        {[
          { to: '/dashboard', label: t(language, 'dashboard'), icon: LayoutDashboard },
          { to: '/profit-optimizer', label: 'Profit', icon: TrendingUp },
          { to: '/disease', label: 'Doctor', icon: Microscope },
          { to: '/mandi', label: 'Mandi', icon: Store },
          { to: '/assistant', label: 'AI Help', icon: MessageSquareText },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[11px] font-medium ${
                  isActive ? 'text-forest-700 bg-forest-50' : 'text-gray-500'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
