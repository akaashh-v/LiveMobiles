import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BatteryCharging,
  Cable,
  Cpu,
  HardDrive,
  Headphones,
  ShieldCheck,
  Smartphone as PhoneIcon,
  Speaker,
  Sparkles,
  Truck,
  Watch,
  Wrench,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { AccessoryCard } from '../components/AccessoryCard';
import { ProductImage } from '../components/ProductImage';

const FEATURED_CATEGORIES = [
  { label: 'Smartphones', to: '/smartphones', icon: PhoneIcon, color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400' },
  { label: 'Chargers', to: '/accessories?category=Chargers+and+Adapters', icon: Zap, color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400' },
  { label: 'USB Cables', to: '/accessories?category=USB+Type-C+Cables', icon: Cable, color: 'bg-sky-50 text-sky-600 dark:bg-sky-950/70 dark:text-sky-400' },
  { label: 'Earphones', to: '/accessories?category=Earphones', icon: Headphones, color: 'bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400' },
  { label: 'Headphones', to: '/accessories?category=Bluetooth+Headphones', icon: Headphones, color: 'bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400' },
  { label: 'Bluetooth Speakers', to: '/accessories?category=Speakers', icon: Speaker, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400' },
  { label: 'Power Banks', to: '/accessories?category=Power+Banks', icon: BatteryCharging, color: 'bg-teal-50 text-teal-600 dark:bg-teal-950/70 dark:text-teal-400' },
  { label: 'Memory & SD Cards', to: '/accessories?category=Micro+SD+Cards', icon: HardDrive, color: 'bg-orange-50 text-orange-600 dark:bg-orange-950/70 dark:text-orange-400' },
  { label: 'Phone Cases', to: '/accessories?category=Phone+Covers', icon: ShieldCheck, color: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-950/70 dark:text-cyan-400' },
  { label: 'Screen Protectors', to: '/accessories?category=Tempered+Glass', icon: Sparkles, color: 'bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-950/70 dark:text-fuchsia-400' },
  { label: 'Smart Watches', to: '/accessories?category=Smart+Watches', icon: Watch, color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400' },
  { label: 'All Accessories', to: '/accessories', icon: Cpu, color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
];

type ShowcaseTab = 'bestsellers' | 'budget' | 'premium' | 'latest' | 'accessories';

export const HomePage: React.FC = () => {
  const { banners, brands, smartphones, accessories, repairServices } = useStore();
  const activeBanners = banners.filter((b) => b.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [showcaseTab, setShowcaseTab] = useState<ShowcaseTab>('bestsellers');

  // Auto-slide hero banners smoothly every 4.5 seconds (no arrow buttons)
  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = setInterval(() => {
      setBannerIdx((i) => (i + 1) % activeBanners.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [activeBanners.length]);

  const currentBanner = activeBanners[bannerIdx % Math.max(1, activeBanners.length)];
  const activeBrands = brands.filter((b) => b.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
  const activePhones = smartphones.filter((p) => p.isActive);
  const activeAccessories = accessories.filter((a) => a.isActive);

  const showcasePhones = (() => {
    switch (showcaseTab) {
      case 'budget':
        return activePhones.filter((p) => (p.variants[0]?.price ?? 0) <= 32000).slice(0, 4);
      case 'premium':
        return activePhones.filter((p) => (p.variants[0]?.price ?? 0) >= 50000).slice(0, 4);
      case 'latest':
        return [...activePhones].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
      case 'bestsellers':
      default:
        return activePhones.filter((p) => p.isBestseller).slice(0, 4);
    }
  })();

  return (
    <div className="space-y-14 pb-8">
      {/* HERO SECTION (Auto-Sliding Carousel with Indicator Dots) */}
      {currentBanner && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5">
          <div
            className={`relative rounded-3xl overflow-hidden bg-gradient-to-br ${currentBanner.bgGradient} text-white shadow-xl transition-all duration-500`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 p-7 sm:p-12">
              <div className="lg:col-span-7 space-y-5 z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-xs font-bold tracking-wider uppercase text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  {currentBanner.badgeText}
                </span>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight">
                  {currentBanner.title}
                </h1>
                <p className="text-slate-200 text-sm sm:text-base max-w-xl leading-relaxed">
                  {currentBanner.subtitle}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to={currentBanner.ctaLink}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-slate-900 font-bold text-sm hover:bg-indigo-50 transition-colors shadow-lg"
                  >
                    {currentBanner.ctaText}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/repair"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition-colors"
                  >
                    <Wrench className="w-4 h-4" />
                    Book Repair Service
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 flex justify-center">
                <div className="w-56 h-56 sm:w-72 sm:h-72 rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-4 flex items-center justify-center shadow-2xl">
                  <ProductImage
                    src={currentBanner.imageUrl}
                    alt={currentBanner.title}
                    className="max-h-full w-auto object-contain rounded-xl transition-all duration-500"
                  />
                </div>
              </div>
            </div>

            {/* Slide Indicator Dots (No Arrows) */}
            {activeBanners.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
                {activeBanners.map((b, idx) => (
                  <button
                    key={b.id}
                    onClick={() => setBannerIdx(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === bannerIdx % activeBanners.length
                        ? 'w-7 bg-white'
                        : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* TRUST HIGHLIGHTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: ShieldCheck, title: '100% Genuine Units', sub: 'Official brand warranty & GST bill' },
            { icon: Truck, title: 'Fast Pan-India Delivery', sub: 'Same-day pickup available in store' },
            { icon: Wrench, title: 'Certified Repair Lab', sub: 'Live tracking & inspection quotes' },
            { icon: PhoneIcon, title: 'Compare Smartphones', sub: 'Side-by-side specs & INR pricing' },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 flex items-center gap-3.5 shadow-xs"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SHOP BY BRAND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Shop by Brand</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Explore all major smartphone manufacturers in India
            </p>
          </div>
          <Link
            to="/smartphones"
            className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            All Brands <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {activeBrands
            .filter((b) => b.categoryScope !== 'accessories')
            .map((brand) => (
              <Link
                key={brand.id}
                to={`/smartphones?brand=${brand.slug}`}
                className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3.5 flex flex-col items-center justify-center gap-2 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all"
              >
                <div className="h-8 flex items-center justify-center">
                  {brand.logoUrl ? (
                    <img
                      src={brand.logoUrl}
                      alt={brand.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                      className="max-h-6 max-w-[72px] object-contain opacity-85 group-hover:opacity-100 dark:invert"
                    />
                  ) : (
                    <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center">
                      {brand.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 text-center">
                  {brand.name}
                </span>
              </Link>
            ))}
        </div>
      </section>

      {/* LATEST SMARTPHONES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Latest Smartphones</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Newly launched 5G devices with verified pricing & warranty
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/compare"
              className="hidden sm:inline-flex text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600"
            >
              Compare Models
            </Link>
            <Link
              to="/smartphones"
              className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {activePhones.slice(0, 8).map((phone) => (
            <ProductCard key={phone.id} phone={phone} />
          ))}
        </div>
      </section>

      {/* FEATURED CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-6">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Featured Categories</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Smartphones, fast chargers, audio, protection & wearables
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {FEATURED_CATEGORIES.map((cat) => (
            <Link
              key={cat.label}
              to={cat.to}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col items-center text-center gap-2.5 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all"
            >
              <div className={`w-11 h-11 rounded-xl ${cat.color} flex items-center justify-center`}>
                <cat.icon className="w-5 h-5" />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">{cat.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED COLLECTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Popular Collections</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Browse smartphones across budgets & categories</p>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                ['bestsellers', 'Best Sellers'],
                ['budget', 'Budget Phones'],
                ['premium', 'Premium'],
                ['latest', 'Latest Launches'],
                ['accessories', 'Accessories'],
              ] as Array<[ShowcaseTab, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setShowcaseTab(key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  showcaseTab === key
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {showcaseTab === 'accessories' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {activeAccessories.slice(0, 4).map((acc) => (
              <AccessoryCard key={acc.id} accessory={acc} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {showcasePhones.map((phone) => (
              <ProductCard key={phone.id} phone={phone} />
            ))}
          </div>
        )}
      </section>

      {/* REPAIR SERVICES PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 rounded-3xl p-7 sm:p-10 text-white shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <Wrench className="w-3.5 h-3.5" />
              All-Brand Smartphone Repair Lab
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight">
              Cracked Screen, Weak Battery or Water Damage?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
              We service Apple, Samsung, OnePlus, Xiaomi, Redmi, POCO, realme, vivo, OPPO, iQOO,
              Motorola, Nothing, Google Pixel & more. Repair cost is shared transparently after
              physical inspection—no hidden charges.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/repair"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors"
              >
                Book a Repair <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/repair?tab=track"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors"
              >
                Track Repair Status
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {repairServices.slice(0, 6).map((srv) => (
              <Link
                key={srv.id}
                to={`/repair?service=${encodeURIComponent(srv.name)}`}
                className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
              >
                <div className="text-sm font-semibold text-white">{srv.name}</div>
                <div className="text-[11px] text-emerald-300 mt-1">{srv.estimatedTurnaround}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
