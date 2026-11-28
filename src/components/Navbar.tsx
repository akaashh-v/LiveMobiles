import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sun,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

export const Navbar: React.FC = () => {
  const {
    smartphones,
    accessories,
    brands,
    repairServices,
    cart,
    wishlistIds,
    currentUser,
    storeSettings,
    darkMode,
    toggleDarkMode,
  } = useStore();
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ label: string; sub: string; link: string; price?: number }> = [];

    brands
      .filter((b) => b.isActive && b.name.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((b) =>
        results.push({
          label: `${b.name} Smartphones`,
          sub: 'Brand',
          link: `/smartphones?brand=${b.slug}`,
        })
      );

    smartphones
      .filter(
        (p) =>
          p.isActive &&
          (p.name.toLowerCase().includes(q) ||
            p.brandName.toLowerCase().includes(q) ||
            p.processor.toLowerCase().includes(q) ||
            p.os.toLowerCase().includes(q))
      )
      .slice(0, 4)
      .forEach((p) =>
        results.push({
          label: `${p.brandName} ${p.name}`,
          sub: `${p.processor} • ${p.networkSupport}`,
          link: `/product/${p.slug}`,
          price: p.variants[0]?.price,
        })
      );

    accessories
      .filter(
        (a) =>
          a.isActive &&
          (a.name.toLowerCase().includes(q) ||
            a.categoryName.toLowerCase().includes(q) ||
            a.brandName.toLowerCase().includes(q))
      )
      .slice(0, 3)
      .forEach((a) =>
        results.push({
          label: a.name,
          sub: a.categoryName,
          link: `/accessories/${a.slug}`,
          price: a.price,
        })
      );

    repairServices
      .filter((r) => r.name.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((r) =>
        results.push({
          label: r.name,
          sub: 'Repair Service',
          link: `/repair?service=${encodeURIComponent(r.name)}`,
        })
      );

    return results.slice(0, 8);
  }, [query, brands, smartphones, accessories, repairServices]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchFocused(false);
    navigate(`/smartphones?q=${encodeURIComponent(query.trim())}`);
  };

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Smartphones', to: '/smartphones' },
    { label: 'Accessories', to: '/accessories' },
    { label: 'Repair Services', to: '/repair' },
    { label: 'Contact Us', to: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
      {/* Top utility bar */}
      <div className="bg-slate-900 text-slate-200 text-xs py-1.5 px-4 hidden sm:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              100% Genuine Products • GST Invoice • Pan-India Delivery
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/repair?tab=track" className="hover:text-white underline-offset-2 hover:underline">
              Track Repair Status
            </Link>
            <span>Support: {storeSettings.phone}</span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Logo */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white block">
                {storeSettings.storeName}
              </span>
              <span className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400 tracking-wide uppercase hidden sm:block">
                Store & Express Repair
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="px-3 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Global Search */}
        <div className="relative flex-1 max-w-md hidden md:block">
          <form onSubmit={handleSearchSubmit}>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              placeholder="Search iPhone, Samsung, chargers, repair..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 border border-transparent focus:bg-white focus:border-indigo-300 rounded-xl outline-none transition-all"
            />
          </form>

          {searchFocused && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onMouseDown={() => {
                    setQuery('');
                    navigate(s.link);
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-indigo-50/60 flex items-center justify-between border-b border-slate-100 last:border-none"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900">{s.label}</div>
                    <div className="text-xs text-slate-500">{s.sub}</div>
                  </div>
                  {s.price !== undefined && (
                    <span className="text-xs font-bold text-indigo-600">{formatINR(s.price)}</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={toggleDarkMode}
            aria-label="Toggle Dark Mode"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
          </button>

          {currentUser?.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold hover:bg-amber-200 transition-colors"
            >
              <Wrench className="w-3.5 h-3.5" />
              Admin
            </Link>
          )}

          <Link
            to="/account"
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium"
          >
            <User className="w-5 h-5" />
            <span className="hidden xl:inline">
              {currentUser ? currentUser.fullName.split(' ')[0] : 'Login'}
            </span>
          </Link>

          <Link
            to="/account?tab=wishlist"
            className="relative p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 text-sm font-semibold transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span className="bg-white text-indigo-700 text-[11px] font-bold px-1.5 py-0.2 rounded-full">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Search + Drawer */}
      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search smartphones, brands, accessories..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 rounded-xl outline-none"
          />
        </form>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600"
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-amber-800 bg-amber-50"
          >
            Admin Dashboard
          </Link>
        </div>
      )}
    </header>
  );
};
