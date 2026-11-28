import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, CheckCircle2 } from 'lucide-react';
import type { Smartphone } from '../types';
import { calcDiscountPercent, formatINR } from '../utils/format';
import { useStore } from '../context/StoreContext';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  phone: Smartphone;
}

export const ProductCard: React.FC<ProductCardProps> = ({ phone }) => {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const defaultVariant = phone.variants[0];
  const primaryImage = phone.images.find((i) => i.isPrimary)?.url || phone.images[0]?.url;

  if (!defaultVariant) return null;

  const discount = calcDiscountPercent(defaultVariant.price, defaultVariant.originalPrice);
  const totalStock = phone.variants.reduce((sum, v) => sum + v.stockQty, 0);
  const inStock = totalStock > 0;
  const wishlisted = isWishlisted(phone.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    addToCart({
      cartKey: `phone:${phone.id}:${defaultVariant.id}`,
      itemType: 'smartphone',
      itemId: phone.id,
      variantId: defaultVariant.id,
      name: phone.name,
      brandName: phone.brandName,
      variantLabel: `${defaultVariant.ramGb}GB / ${defaultVariant.storageGb}GB • ${defaultVariant.colorName}`,
      imageUrl: primaryImage || '',
      unitPrice: defaultVariant.price,
      originalPrice: defaultVariant.originalPrice,
      quantity: 1,
      maxStock: defaultVariant.stockQty,
    });
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-indigo-200 transition-all duration-300 flex flex-col overflow-hidden">
      <div className="relative bg-slate-50/70 p-4 h-56 flex items-center justify-center overflow-hidden">
        {discount > 0 && (
          <span className="absolute top-3 left-3 z-10 bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            {discount}% OFF
          </span>
        )}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(phone.id);
          }}
          aria-label="Toggle wishlist"
          className={`absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 backdrop-blur shadow-sm border border-slate-200/60 transition-colors ${
            wishlisted ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-rose-500' : ''}`} />
        </button>

        <Link to={`/product/${phone.slug}`} className="w-full h-full flex items-center justify-center">
          <ProductImage
            src={primaryImage}
            alt={phone.name}
            brand={phone.brandName}
            className="max-h-44 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
            {phone.brandName}
          </span>
          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs font-semibold px-2 py-0.5 rounded-md">
            {phone.rating.toFixed(1)} <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
          </span>
        </div>

        <Link
          to={`/product/${phone.slug}`}
          className="font-semibold text-slate-900 text-sm sm:text-base line-clamp-1 hover:text-indigo-600 transition-colors"
        >
          {phone.name}
        </Link>

        <p className="text-xs text-slate-500 mt-1 line-clamp-1">
          {defaultVariant.ramGb} GB RAM | {defaultVariant.storageGb} GB • {phone.networkSupport}
        </p>

        <div className="mt-3 flex items-baseline gap-2 flex-wrap">
          <span className="text-lg font-bold text-slate-900">{formatINR(defaultVariant.price)}</span>
          {defaultVariant.originalPrice > defaultVariant.price && (
            <span className="text-xs text-slate-400 line-through">
              {formatINR(defaultVariant.originalPrice)}
            </span>
          )}
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-xs">
          {inStock ? (
            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {phone.stockVerified ? 'In Stock (Verified)' : 'Available'}
            </span>
          ) : (
            <span className="text-rose-600 font-medium">Out of Stock</span>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
          <Link
            to={`/product/${phone.slug}`}
            className="text-center text-xs font-semibold py-2 px-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
          >
            View Details
          </Link>
          <button
            onClick={handleAddToCart}
            disabled={!inStock}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold py-2 px-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
};
