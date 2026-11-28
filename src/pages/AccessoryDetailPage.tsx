import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, MessageCircle, ShoppingCart, Star, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, calcDiscountPercent, formatINR } from '../utils/format';
import { ProductImage } from '../components/ProductImage';

export const AccessoryDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { accessories, addToCart, storeSettings } = useStore();
  const [added, setAdded] = useState(false);

  const acc = accessories.find((a) => a.slug === slug);

  if (!acc) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Accessory Not Found</h1>
        <Link to="/accessories" className="mt-4 inline-block text-indigo-600 font-semibold">
          ← Back to Accessories
        </Link>
      </div>
    );
  }

  const discount = calcDiscountPercent(acc.price, acc.originalPrice);
  const inStock = acc.stockQty > 0;

  const handleAdd = (goCheckout = false) => {
    if (!inStock) return;
    addToCart({
      cartKey: `acc:${acc.id}`,
      itemType: 'accessory',
      itemId: acc.id,
      name: acc.name,
      brandName: acc.brandName,
      variantLabel: acc.categoryName,
      imageUrl: acc.images[0] || '',
      unitPrice: acc.price,
      originalPrice: acc.originalPrice,
      quantity: 1,
      maxStock: acc.stockQty,
    });
    if (goCheckout) navigate('/checkout');
    else {
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <nav className="text-xs text-slate-500 flex items-center gap-2">
        <Link to="/" className="hover:text-indigo-600">Home</Link>
        <span>/</span>
        <Link to="/accessories" className="hover:text-indigo-600">Accessories</Link>
        <span>/</span>
        <span className="text-slate-800 font-medium">{acc.name}</span>
      </nav>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 bg-slate-50 rounded-2xl p-6 flex items-center justify-center h-80">
          <ProductImage
            src={acc.images[0]}
            alt={acc.name}
            brand={acc.brandName}
            className="max-h-64 w-auto object-contain"
          />
        </div>

        <div className="md:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              {acc.brandName}
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs font-medium text-slate-600">{acc.categoryName}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">{acc.name}</h1>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-2.5 py-0.5 rounded-md">
              {acc.rating.toFixed(1)} <Star className="w-3 h-3 fill-white" />
            </span>
            <span className="text-xs text-slate-500">{acc.reviewCount} ratings</span>
          </div>

          <div className="flex items-baseline gap-3 pt-1">
            <span className="text-3xl font-extrabold text-slate-900">{formatINR(acc.price)}</span>
            {acc.originalPrice > acc.price && (
              <>
                <span className="text-base text-slate-400 line-through">
                  {formatINR(acc.originalPrice)}
                </span>
                <span className="text-sm font-bold text-emerald-600">{discount}% off</span>
              </>
            )}
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{acc.description}</p>

          <div className="text-sm space-y-1.5 pt-2">
            <div>
              <span className="font-semibold text-slate-800">Compatibility: </span>
              <span className="text-slate-600">{acc.compatibility}</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
              <CheckCircle2 className="w-4 h-4" />
              {inStock ? `In Stock (${acc.stockQty} available)` : 'Out of Stock'}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 max-w-md">
            <button
              onClick={() => handleAdd(false)}
              disabled={!inStock}
              className="py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              {added ? 'Added!' : 'Add to Cart'}
            </button>
            <button
              onClick={() => handleAdd(true)}
              disabled={!inStock}
              className="py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              Buy Now
            </button>
          </div>

          <a
            href={buildWhatsAppUrl(
              storeSettings.whatsappNumber,
              `Hi ${storeSettings.storeName}, I want to enquire about ${acc.name} (${formatINR(acc.price)}).`
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 hover:underline pt-1"
          >
            <MessageCircle className="w-4 h-4" />
            Enquire on WhatsApp
          </a>
        </div>
      </div>

      {/* Specifications */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6">
        <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Specifications</h2>
        <div className="divide-y divide-slate-100 text-sm">
          {Object.entries(acc.specifications).map(([key, val]) => (
            <div key={key} className="py-2.5 grid grid-cols-3 gap-4">
              <span className="text-slate-500 font-medium">{key}</span>
              <span className="col-span-2 text-slate-900 font-semibold">{val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
