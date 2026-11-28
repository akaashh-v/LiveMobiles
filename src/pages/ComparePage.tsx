import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeftRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import { ProductImage } from '../components/ProductImage';

export const ComparePage: React.FC = () => {
  const { smartphones } = useStore();
  const [searchParams] = useSearchParams();
  const initialFirst = searchParams.get('phones') || smartphones[0]?.id || '';

  const [selectedIds, setSelectedIds] = useState<string[]>([
    initialFirst,
    smartphones[1]?.id || '',
    smartphones[2]?.id || '',
  ]);

  const phonesToCompare = selectedIds.map((id) => smartphones.find((p) => p.id === id) || null);

  const specRows: Array<{ label: string; getValue: (p: (typeof smartphones)[0]) => string }> = [
    { label: 'Starting Price', getValue: (p) => formatINR(p.variants[0]?.price || 0) },
    { label: 'Display', getValue: (p) => p.displaySpec },
    { label: 'Processor', getValue: (p) => p.processor },
    { label: 'Rear Camera', getValue: (p) => p.rearCamera },
    { label: 'Front Camera', getValue: (p) => p.frontCamera },
    { label: 'Battery', getValue: (p) => `${p.batteryMah} mAh` },
    { label: 'Charging', getValue: (p) => p.chargingSpeed },
    { label: 'OS', getValue: (p) => p.os },
    { label: 'Network', getValue: (p) => p.networkSupport },
    { label: 'Rating', getValue: (p) => `${p.rating.toFixed(1)} ★ (${p.reviewCount})` },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
          <ArrowLeftRight className="w-6 h-6 text-indigo-600" />
          Compare Smartphones
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Side-by-side specification & INR price comparison
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70">
              <th className="p-4 text-left font-bold text-slate-600 w-48">Specification</th>
              {[0, 1, 2].map((colIdx) => {
                const phone = phonesToCompare[colIdx];
                return (
                  <th key={colIdx} className="p-4 align-top w-64">
                    <select
                      value={selectedIds[colIdx]}
                      onChange={(e) => {
                        const next = [...selectedIds];
                        next[colIdx] = e.target.value;
                        setSelectedIds(next);
                      }}
                      className="w-full px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white mb-4"
                    >
                      <option value="">-- Select Smartphone --</option>
                      {smartphones.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.brandName} {p.name}
                        </option>
                      ))}
                    </select>
                    {phone && (
                      <Link to={`/product/${phone.slug}`} className="block text-center group">
                        <div className="h-32 flex items-center justify-center mb-2">
                          <ProductImage
                            src={phone.images[0]?.url}
                            alt={phone.name}
                            brand={phone.brandName}
                            className="max-h-28 w-auto object-contain"
                          />
                        </div>
                        <div className="font-bold text-slate-900 group-hover:text-indigo-600">
                          {phone.brandName} {phone.name}
                        </div>
                      </Link>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {specRows.map((row) => (
              <tr key={row.label} className="hover:bg-slate-50/60">
                <td className="p-4 font-semibold text-slate-600">{row.label}</td>
                {[0, 1, 2].map((colIdx) => {
                  const phone = phonesToCompare[colIdx];
                  return (
                    <td key={colIdx} className="p-4 text-center text-slate-900 font-medium">
                      {phone ? row.getValue(phone) : '—'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
