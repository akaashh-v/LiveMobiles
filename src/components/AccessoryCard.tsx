import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import type { Accessory } from '../types';
import { calcDiscountPercent, formatINR } from '../utils/format';
import { useStore } from '../context/StoreContext';
import { ProductImage } from './ProductImage';

interface AccessoryCardProps {
  accessory: Accessory;
}

export const AccessoryCard: React.FC<AccessoryCardProps> = ({ accessory }) => {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const discount = calcDiscountPercent(accessory.price, accessory.originalPrice);
  const inStock = accessory.stockQty > 0;
  const wishlisted = isWishlisted(accessory.id);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!inStock) return;
    addToCart({
      cartKey: `acc:${accessory.id}`,
      itemType: 'accessory',
      itemId: accessory.id,
      name: accessory.name,
      brandName: accessory.brandName,
      variantLabel: accessory.categoryName,
      imageUrl: accessory.images[0] || '',
      unitPrice: accessory.price,
      originalPrice: accessory.originalPrice,
      quantity: 1,
      maxStock: accessory.stockQty,
    });
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg hover:border-indigo-200 transition-all duration-300 flex flex-col overflow-hidden">
      <div className="relative bg-slate-50/70 p-4 h-48 flex items-center justify-center">
        {discount > 0 && (
          <span className="absolute top-3 left-3 z-10 bg-amber-500 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
            {discount}% OFF
          </span>
        )}
        <button
          onClick={() => toggleWishlist(accessory.id)}
          aria-label="Toggle wishlist"
          className={`absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 shadow-sm border border-slate-200/60 ${
            wishlisted ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-rose-500' : ''}`} />
        </button>

        <Link to={`/accessories/${accessory.slug}`} className="w-full h-full flex items-center justify-center">
          <ProductImage
            src={accessory.images[0]}
            alt={accessory.name}
            brand={accessory.brandName}
            className="max-h-36 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold text-indigo-600 truncate">
            {accessory.categoryName}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
            {accessory.rating.toFixed(1)} <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
          </span>
        </div>

        <Link
          to={`/accessories/${accessory.slug}`}
          className="font-semibold text-slate-900 text-sm line-clamp-2 hover:text-indigo-600 transition-colors"
        >
          {accessory.name}
        </Link>

        <p className="text-xs text-slate-500 mt-1 line-clamp-1">{accessory.compatibility}</p>

        <div className="mt-auto pt-3 flex items-baseline gap-2">
          <span className="text-base font-bold text-slate-900">{formatINR(accessory.price)}</span>
          {accessory.originalPrice > accessory.price && (
            <span className="text-xs text-slate-400 line-through">
              {formatINR(accessory.originalPrice)}
            </span>
          )}
        </div>

        <button
          onClick={handleAdd}
          disabled={!inStock}
          className="mt-3 w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold py-2.5 px-3 rounded-xl bg-slate-900 text-white hover:bg-indigo-600 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer"
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          {inStock ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
};
