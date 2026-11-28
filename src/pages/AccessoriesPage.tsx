import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ACCESSORY_CATEGORIES } from '../data/seedData';
import { AccessoryCard } from '../components/AccessoryCard';

export const AccessoriesPage: React.FC = () => {
  const { accessories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc'>('popular');

  const filtered = useMemo(() => {
    const activeCat = searchParams.get('category') ?? selectedCategory;
    const q = query.trim().toLowerCase();

    let list = accessories.filter((a) => {
      if (!a.isActive) return false;
      if (activeCat && a.categoryName.toLowerCase() !== activeCat.toLowerCase()) return false;
      if (q) {
        const hay = `${a.name} ${a.brandName} ${a.categoryName} ${a.compatibility}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'popular') list = [...list].sort((a, b) => b.reviewCount - a.reviewCount);

    return list;
  }, [accessories, searchParams, selectedCategory, query, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Mobile Accessories Store
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Genuine chargers, cables, TWS earbuds, power banks, cases, tempered glass & wearables
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search accessories..."
              className="pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl bg-white outline-none focus:border-indigo-400"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
          >
            <option value="popular">Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
        <button
          onClick={() => {
            setSelectedCategory('');
            setSearchParams({});
          }}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
            !(searchParams.get('category') ?? selectedCategory)
              ? 'bg-indigo-600 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          All Categories
        </button>
        {ACCESSORY_CATEGORIES.map((cat) => {
          const active = (searchParams.get('category') ?? selectedCategory) === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setSearchParams({ category: cat });
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="text-slate-700 font-semibold">No accessories found in this category yet.</p>
          <button
            onClick={() => {
              setSelectedCategory('');
              setQuery('');
              setSearchParams({});
            }}
            className="mt-3 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
          >
            View All Accessories
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((acc) => (
            <AccessoryCard key={acc.id} accessory={acc} />
          ))}
        </div>
      )}
    </div>
  );
};
