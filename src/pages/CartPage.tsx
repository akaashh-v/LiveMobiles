import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import { ProductImage } from '../components/ProductImage';

export const CartPage: React.FC = () => {
  const { cart, updateCartQty, removeFromCart, coupons } = useStore();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalMrp = cart.reduce((sum, item) => sum + item.originalPrice * item.quantity, 0);
  const productSavings = Math.max(0, totalMrp - subtotal);

  const appliedCoupon = coupons.find(
    (c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase() && c.isActive
  );

  let couponDiscount = 0;
  if (appliedCoupon && subtotal >= appliedCoupon.minOrderAmount) {
    if (appliedCoupon.discountType === 'flat') {
      couponDiscount = appliedCoupon.discountValue;
    } else {
      couponDiscount = (subtotal * appliedCoupon.discountValue) / 100;
      if (appliedCoupon.maxDiscountAmount) {
        couponDiscount = Math.min(couponDiscount, appliedCoupon.maxDiscountAmount);
      }
    }
  }

  const finalTotal = Math.max(0, subtotal - couponDiscount);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const found = coupons.find(
      (c) => c.code.toUpperCase() === couponInput.trim().toUpperCase() && c.isActive
    );
    if (!found) {
      setCouponError('Invalid or expired coupon code.');
      return;
    }
    if (subtotal < found.minOrderAmount) {
      setCouponError(`Minimum order of ${formatINR(found.minOrderAmount)} required for ${found.code}.`);
      return;
    }
    setAppliedCouponCode(found.code);
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Your Shopping Cart is Empty</h1>
        <p className="text-sm text-slate-500">
          Explore latest 5G smartphones and genuine mobile accessories.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            to="/smartphones"
            className="px-6 py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700"
          >
            Browse Smartphones
          </Link>
          <Link
            to="/accessories"
            className="px-6 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50"
          >
            Shop Accessories
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-6">
        Shopping Cart ({cart.reduce((s, i) => s + i.quantity, 0)} items)
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => (
            <div
              key={item.cartKey}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex gap-4 items-center shadow-xs"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-50 rounded-xl p-2 shrink-0 flex items-center justify-center">
                <ProductImage src={item.imageUrl} alt={item.name} brand={item.brandName} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold uppercase text-indigo-600">{item.brandName}</div>
                <div className="font-bold text-slate-900 text-sm sm:text-base truncate">{item.name}</div>
                {item.variantLabel && (
                  <div className="text-xs text-slate-500 mt-0.5">{item.variantLabel}</div>
                )}

                <div className="flex items-baseline gap-2 mt-2">
                  <span className="font-bold text-slate-900">{formatINR(item.unitPrice)}</span>
                  {item.originalPrice > item.unitPrice && (
                    <span className="text-xs text-slate-400 line-through">
                      {formatINR(item.originalPrice)}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between mt-3">
                  <div className="inline-flex items-center border border-slate-200 rounded-xl bg-slate-50">
                    <button
                      onClick={() => updateCartQty(item.cartKey, item.quantity - 1)}
                      className="p-1.5 hover:bg-slate-200 rounded-l-xl cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-bold">{item.quantity}</span>
                    <button
                      onClick={() => updateCartQty(item.cartKey, item.quantity + 1)}
                      disabled={item.quantity >= item.maxStock}
                      className="p-1.5 hover:bg-slate-200 rounded-r-xl disabled:opacity-40 cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.cartKey)}
                    className="text-xs font-semibold text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Price Summary */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4 sticky top-24">
            <h2 className="font-display text-lg font-bold text-slate-900">Price Details</h2>

            {/* Coupon */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon (e.g. CELLCRAFT500)"
                  className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                Apply
              </button>
            </form>
            {couponError && <p className="text-xs text-rose-600">{couponError}</p>}
            {appliedCoupon && (
              <p className="text-xs text-emerald-700 font-semibold">
                Coupon {appliedCoupon.code} applied! Saving {formatINR(couponDiscount)}
              </p>
            )}

            <div className="border-t border-slate-100 pt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-medium text-slate-900">{formatINR(subtotal)}</span>
              </div>
              {productSavings > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>MRP Discount</span>
                  <span>− {formatINR(productSavings)}</span>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>− {formatINR(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charges</span>
                <span className="text-emerald-600 font-semibold">FREE</span>
              </div>
              <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-extrabold text-slate-900">
                <span>Total Amount</span>
                <span>{formatINR(finalTotal)}</span>
              </div>
            </div>

            <button
              onClick={() =>
                navigate('/checkout', {
                  state: { couponCode: appliedCoupon?.code || '', couponDiscount },
                })
              }
              className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
