import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertCircle, CheckCircle2, CreditCard, ShieldCheck, Smartphone, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatINR } from '../utils/format';
import type { Order } from '../types';

export const CheckoutPage: React.FC = () => {
  const { cart, currentUser, placeOrder, storeSettings } = useStore();
  const location = useLocation();
  const state = (location.state as { couponCode?: string; couponDiscount?: number } | null) || {};

  const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined;
  const isGatewayConfigured = Boolean(razorpayKey && razorpayKey.trim().length > 0);

  const [customerName, setCustomerName] = useState(currentUser?.fullName || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [addressLine1, setAddressLine1] = useState(currentUser?.addresses[0]?.addressLine1 || '');
  const [addressLine2, setAddressLine2] = useState(currentUser?.addresses[0]?.addressLine2 || '');
  const [city, setCity] = useState(currentUser?.addresses[0]?.city || '');
  const [stateName, setStateName] = useState(currentUser?.addresses[0]?.state || 'Karnataka');
  const [pincode, setPincode] = useState(currentUser?.addresses[0]?.pincode || '');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi' | 'online'>('cod');
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discountAmount = state.couponDiscount || 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    if (!/^\d{10}$/.test(customerPhone.replace(/\D/g, '').slice(-10))) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!/^\d{6}$/.test(pincode)) {
      setError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    if (paymentMethod === 'online' && !isGatewayConfigured) {
      setError(
        'Online Payment Gateway credentials (VITE_RAZORPAY_KEY_ID) are not configured. Please choose Cash on Delivery or UPI.'
      );
      return;
    }

    const order = placeOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.replace(/\D/g, '').slice(-10),
      customerEmail: customerEmail.trim() || undefined,
      shippingAddress: {
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim() || undefined,
        city: city.trim(),
        state: stateName.trim(),
      },
      pincode,
      items: cart.map((c) => ({
        itemType: c.itemType,
        productId: c.itemId,
        variantId: c.variantId,
        name: c.name,
        variantLabel: c.variantLabel,
        imageUrl: c.imageUrl,
        unitPrice: c.unitPrice,
        quantity: c.quantity,
        lineTotal: c.unitPrice * c.quantity,
      })),
      subtotal,
      discountAmount,
      couponCode: state.couponCode || undefined,
      totalAmount: finalTotal,
      paymentMethod,
      paymentStatus: 'pending',
      orderStatus: 'placed',
    });

    setPlacedOrder(order);
  };

  if (placedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-5 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Order Placed Successfully!
          </h1>
          <p className="text-sm text-slate-600">
            Order Number:{' '}
            <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
              {placedOrder.orderNumber}
            </span>
          </p>

          <div className="bg-slate-50 rounded-2xl p-4 text-left text-sm space-y-1.5 border border-slate-200">
            <div><span className="text-slate-500">Customer:</span> <strong>{placedOrder.customerName}</strong></div>
            <div><span className="text-slate-500">Total Payable:</span> <strong>{formatINR(placedOrder.totalAmount)}</strong></div>
            <div><span className="text-slate-500">Payment Method:</span> <strong className="uppercase">{placedOrder.paymentMethod}</strong></div>
            <div><span className="text-slate-500">Delivery PIN:</span> <strong>{placedOrder.pincode}</strong></div>
          </div>

          {placedOrder.paymentMethod === 'upi' && (
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900">
              Please complete UPI transfer of <strong>{formatINR(placedOrder.totalAmount)}</strong> to{' '}
              <strong>{storeSettings.upiId}</strong> with reference <strong>{placedOrder.orderNumber}</strong>.
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a
              href={buildWhatsAppUrl(
                storeSettings.whatsappNumber,
                `Hi ${storeSettings.storeName}, I placed order ${placedOrder.orderNumber} for ${formatINR(placedOrder.totalAmount)}.`
              )}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
            >
              Confirm on WhatsApp
            </a>
            <Link
              to="/account"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700"
            >
              View My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-6">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <div className="lg:col-span-8 space-y-6">
          {/* Customer & Shipping */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              1. Delivery Information
            </h2>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full Name *"
                className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
              />
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="10-Digit Mobile Number *"
                className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="Email Address (for GST invoice)"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
            />

            <input
              type="text"
              required
              value={addressLine1}
              onChange={(e) => setAddressLine1(e.target.value)}
              placeholder="House / Flat No., Building, Street *"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
            />

            <input
              type="text"
              value={addressLine2}
              onChange={(e) => setAddressLine2(e.target.value)}
              placeholder="Landmark / Area (Optional)"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City *"
                className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="State *"
                className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                required
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="6-Digit PIN Code *"
                className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">2. Payment Method</h2>

            <div className="space-y-3">
              <label className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 cursor-pointer hover:border-indigo-300">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 accent-indigo-600"
                />
                <div className="flex-1">
                  <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-emerald-600" />
                    Cash on Delivery (COD) / Pay at Store
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pay via cash or UPI when your order arrives.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 cursor-pointer hover:border-indigo-300">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'upi'}
                  onChange={() => setPaymentMethod('upi')}
                  className="mt-1 accent-indigo-600"
                />
                <div className="flex-1">
                  <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-indigo-600" />
                    Direct UPI Transfer (GPay / PhonePe / Paytm)
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Transfer directly to store UPI ID: <strong>{storeSettings.upiId}</strong>
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 cursor-pointer hover:border-indigo-300">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'online'}
                  onChange={() => setPaymentMethod('online')}
                  className="mt-1 accent-indigo-600"
                />
                <div className="flex-1">
                  <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-slate-700" />
                    Online Payment Gateway (Cards / NetBanking)
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isGatewayConfigured
                      ? 'Razorpay gateway configured and ready.'
                      : 'Requires VITE_RAZORPAY_KEY_ID in .env (not simulated without live credentials).'}
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4 sticky top-24">
            <h2 className="font-display text-lg font-bold text-slate-900">Order Summary</h2>
            <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.cartKey} className="py-2.5 flex justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">
                      {item.name} × {item.quantity}
                    </div>
                    <div className="text-slate-500">{item.variantLabel}</div>
                  </div>
                  <span className="font-bold text-slate-900 shrink-0">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon Discount</span>
                  <span>− {formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-extrabold text-base text-slate-900 pt-2 border-t border-slate-200">
                <span>Payable Total</span>
                <span>{formatINR(finalTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm cursor-pointer"
            >
              Place Order ({formatINR(finalTotal)})
            </button>

            <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              100% Secure Checkout • GST Invoice Included
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};
