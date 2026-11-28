import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { calcDiscountPercent } from '../utils/format';

type SortOption = 'popular' | 'price_asc' | 'price_desc' | 'latest' | 'rating' | 'discount';

export const SmartphonesPage: React.FC = () => {
  const { smartphones, brands } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialBrand = searchParams.get('brand') || '';
  const initialQuery = searchParams.get('q') || '';
  const initialSort = (searchParams.get('sort') as SortOption) || 'popular';

  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [maxPrice, setMaxPrice] = useState<number>(200000);
  const [selectedRam, setSelectedRam] = useState<number | null>(null);
  const [selectedStorage, setSelectedStorage] = useState<number | null>(null);
  const [only5G, setOnly5G] = useState(false);
  const [selectedOs, setSelectedOs] = useState<string>('');
  const [minBattery, setMinBattery] = useState<number>(0);
  const [minRating, setMinRating] = useState<number>(0);
  const [minScreen, setMinScreen] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeBrands = brands.filter((b) => b.isActive && b.categoryScope !== 'accessories');

  const clearFilters = () => {
    setSelectedBrand('');
    setSearchQuery('');
    setMaxPrice(200000);
    setSelectedRam(null);
    setSelectedStorage(null);
    setOnly5G(false);
    setSelectedOs('');
    setMinBattery(0);
    setMinRating(0);
    setMinScreen(0);
    setSearchParams({});
  };

  const filteredPhones = useMemo(() => {
    const q = (searchParams.get('q') ?? searchQuery).trim().toLowerCase();
    const brandParam = searchParams.get('brand') ?? selectedBrand;

    let list = smartphones.filter((p) => {
      if (!p.isActive) return false;
      const basePrice = p.variants[0]?.price ?? 0;

      if (brandParam) {
        const matchedBrand = brands.find((b) => b.slug === brandParam || b.name.toLowerCase() === brandParam.toLowerCase());
        if (matchedBrand && p.brandId !== matchedBrand.id && p.brandName.toLowerCase() !== matchedBrand.name.toLowerCase()) {
          return false;
        }
      }

      if (q) {
        const hay = `${p.brandName} ${p.name} ${p.processor} ${p.os} ${p.rearCamera}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (basePrice > maxPrice) return false;
      if (selectedRam && !p.variants.some((v) => v.ramGb === selectedRam)) return false;
      if (selectedStorage && !p.variants.some((v) => v.storageGb === selectedStorage)) return false;
      if (only5G && !p.networkSupport.includes('5G')) return false;
      if (selectedOs && !p.os.toLowerCase().includes(selectedOs.toLowerCase())) return false;
      if (minBattery > 0 && p.batteryMah < minBattery) return false;
      if (minRating > 0 && p.rating < minRating) return false;
      if (minScreen > 0 && p.screenSizeInches < minScreen) return false;

      return true;
    });

    list = [...list].sort((a, b) => {
      const priceA = a.variants[0]?.price ?? 0;
      const priceB = b.variants[0]?.price ?? 0;
      const discA = calcDiscountPercent(priceA, a.variants[0]?.originalPrice ?? 0);
      const discB = calcDiscountPercent(priceB, b.variants[0]?.originalPrice ?? 0);

      switch (sortBy) {
        case 'price_asc':
          return priceA - priceB;
        case 'price_desc':
          return priceB - priceA;
        case 'latest':
          return b.createdAt.localeCompare(a.createdAt);
        case 'rating':
          return b.rating - a.rating;
        case 'discount':
          return discB - discA;
        case 'popular':
        default:
          return b.reviewCount - a.reviewCount;
      }
    });

    return list;
  }, [
    smartphones,
    brands,
    searchParams,
    selectedBrand,
    searchQuery,
    maxPrice,
    selectedRam,
    selectedStorage,
    only5G,
    selectedOs,
    minBattery,
    minRating,
    minScreen,
    sortBy,
  ]);

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-900 flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
          Filters
        </h3>
        <button onClick={clearFilters} className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer">
          Reset All
        </button>
      </div>

      {/* Brand */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
          Brand
        </label>
        <select
          value={searchParams.get('brand') ?? selectedBrand}
          onChange={(e) => {
            setSelectedBrand(e.target.value);
            if (e.target.value) setSearchParams({ brand: e.target.value });
            else setSearchParams({});
          }}
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
        >
          <option value="">All Brands</option>
          {activeBrands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      {/* Max Price */}
      <div>
        <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          <span>Max Price</span>
          <span className="text-indigo-600">₹{maxPrice.toLocaleString('en-IN')}</span>
        </div>
        <input
          type="range"
          min={10000}
          max={200000}
          step={5000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-indigo-600"
        />
      </div>

      {/* RAM */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
          RAM
        </label>
        <div className="flex flex-wrap gap-1.5">
          {[6, 8, 12, 16].map((ram) => (
            <button
              key={ram}
              onClick={() => setSelectedRam(selectedRam === ram ? null : ram)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                selectedRam === ram
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {ram} GB
            </button>
          ))}
        </div>
      </div>

      {/* Storage */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
          Internal Storage
        </label>
        <div className="flex flex-wrap gap-1.5">
          {[128, 256, 512].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStorage(selectedStorage === st ? null : st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                selectedStorage === st
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {st} GB
            </button>
          ))}
        </div>
      </div>

      {/* OS & 5G */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
          Network & OS
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={only5G}
            onChange={(e) => setOnly5G(e.target.checked)}
            className="rounded accent-indigo-600"
          />
          5G Smartphones Only
        </label>
        <select
          value={selectedOs}
          onChange={(e) => setSelectedOs(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
        >
          <option value="">All Operating Systems</option>
          <option value="Android">Android</option>
          <option value="iOS">Apple iOS</option>
        </select>
      </div>

      {/* Battery & Screen */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
          Battery & Display
        </label>
        <select
          value={minBattery}
          onChange={(e) => setMinBattery(Number(e.target.value))}
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
        >
          <option value={0}>Any Battery</option>
          <option value={4500}>4500 mAh & above</option>
          <option value={5000}>5000 mAh & above</option>
        </select>
        <select
          value={minScreen}
          onChange={(e) => setMinScreen(Number(e.target.value))}
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
        >
          <option value={0}>Any Screen Size</option>
          <option value={6.1}>6.1" & above</option>
          <option value={6.6}>6.6" & above</option>
        </select>
      </div>

      {/* Rating */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
          Customer Rating
        </label>
        <select
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
        >
          <option value={0}>All Ratings</option>
          <option value={4.5}>4.5★ & above</option>
          <option value={4.0}>4.0★ & above</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Smartphones Catalogue
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Showing {filteredPhones.length} verified smartphones in INR (₹)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="latest">Latest Arrivals</option>
            <option value="rating">Highest Rated</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sticky top-24 shadow-xs">
            {FilterPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredPhones.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <p className="text-lg font-semibold text-slate-900">No smartphones match your filters</p>
              <p className="text-sm text-slate-500 mt-1">
                Try clearing some filters or searching for another model.
              </p>
              <button
                onClick={clearFilters}
                className="mt-4 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredPhones.map((phone) => (
                <ProductCard key={phone.id} phone={phone} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end lg:hidden">
          <div className="w-80 max-w-full bg-white h-full p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
              <span className="font-bold text-slate-900">Filter Smartphones</span>
              <button onClick={() => setMobileFiltersOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
};
