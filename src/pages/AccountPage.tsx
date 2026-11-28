import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Heart,
  LogOut,
  MapPin,
  Package,
  Shield,
  Trash2,
  User,
  Wrench,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatDateIN, formatINR } from '../utils/format';
import { ProductCard } from '../components/ProductCard';
import { AccessoryCard } from '../components/AccessoryCard';

export const AccountPage: React.FC = () => {
  const {
    currentUser,
    loginUser,
    signupUser,
    loginDemoCustomer,
    loginDemoAdmin,
    logoutUser,
    orders,
    repairBookings,
    wishlistIds,
    smartphones,
    accessories,
    addAddress,
    removeAddress,
  } = useStore();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState<'orders' | 'repairs' | 'wishlist' | 'addresses'>(
    (searchParams.get('tab') as 'orders' | 'repairs' | 'wishlist' | 'addresses') || 'orders'
  );
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [authMsg, setAuthMsg] = useState('');

  // Address form
  const [addrLine1, setAddrLine1] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'wishlist' || t === 'orders' || t === 'repairs' || t === 'addresses') {
      setTab(t);
    }
  }, [searchParams]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMsg('');
    if (authMode === 'forgot') {
      setAuthMsg('If an account exists for this email, a password reset link has been sent.');
      return;
    }
    if (authMode === 'login') {
      const res = await loginUser(email, password);
      if (!res.ok) setAuthMsg(res.error || 'Login failed');
    } else {
      const res = await signupUser(fullName, email, phone, password);
      if (!res.ok) setAuthMsg(res.error || 'Signup failed');
    }
  };

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-7 space-y-5">
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
              <User className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {authMode === 'login'
                ? 'Customer Login'
                : authMode === 'signup'
                ? 'Create Account'
                : 'Reset Password'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage your orders, wishlist, saved addresses & repair bookings
            </p>
          </div>

          {authMsg && (
            <div className="p-3 rounded-xl bg-indigo-50 text-indigo-800 text-xs font-medium">
              {authMsg}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-3.5">
            {authMode === 'signup' && (
              <>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-Digit Mobile Number"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                />
              </>
            )}

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
            />

            {authMode !== 'forgot' && (
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
              />
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm cursor-pointer"
            >
              {authMode === 'login'
                ? 'Sign In'
                : authMode === 'signup'
                ? 'Create Account'
                : 'Send Reset Link'}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
            <button
              type="button"
              onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
              className="font-semibold text-indigo-600 hover:underline cursor-pointer"
            >
              {authMode === 'login' ? 'New customer? Sign Up' : 'Already have an account? Login'}
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('forgot')}
              className="hover:underline cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2.5">
            <button
              type="button"
              onClick={loginDemoCustomer}
              className="w-full py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <User className="w-4 h-4" />
              Quick Demo Customer Login
            </button>
            <button
              type="button"
              onClick={loginDemoAdmin}
              className="w-full py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Shield className="w-4 h-4" />
              Quick Demo Admin Login (Store Owner)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const wishlistedPhones = smartphones.filter((p) => wishlistIds.includes(p.id));
  const wishlistedAccessories = accessories.filter((a) => wishlistIds.includes(a.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xl">
            {currentUser.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">{currentUser.fullName}</h1>
            <p className="text-xs text-slate-500">
              {currentUser.email} • {currentUser.role.toUpperCase()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {currentUser.role === 'admin' && (
            <Link
              to="/admin"
              className="px-4 py-2 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold hover:bg-amber-200"
            >
              Open Admin Dashboard →
            </Link>
          )}
          <button
            onClick={logoutUser}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {[
          { key: 'orders', label: `Orders (${orders.length})`, icon: Package },
          { key: 'repairs', label: `Repairs (${repairBookings.length})`, icon: Wrench },
          { key: 'wishlist', label: `Wishlist (${wishlistIds.length})`, icon: Heart },
          { key: 'addresses', label: `Addresses (${currentUser.addresses.length})`, icon: MapPin },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as typeof tab)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
              tab === t.key
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              No orders placed yet.
            </div>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="font-mono font-bold text-sm text-indigo-700">
                      {ord.orderNumber}
                    </span>
                    <span className="text-xs text-slate-400 ml-3">{formatDateIN(ord.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold uppercase">
                      {ord.orderStatus}
                    </span>
                    <span className="font-bold text-slate-900">{formatINR(ord.totalAmount)}</span>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm">
                  {ord.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-slate-700">
                      <span>
                        {it.name} ({it.variantLabel}) × {it.quantity}
                      </span>
                      <span className="font-semibold">{formatINR(it.lineTotal)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'repairs' && (
        <div className="space-y-4">
          {repairBookings.map((rb) => (
            <div key={rb.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap justify-between gap-4">
              <div>
                <div className="font-mono font-bold text-sm text-indigo-700">{rb.bookingCode}</div>
                <div className="font-bold text-slate-900">
                  {rb.brandName} {rb.deviceModel} — {rb.problemCategory}
                </div>
                <div className="text-xs text-slate-500 mt-1">Preferred Date: {rb.preferredDate}</div>
              </div>
              <div className="text-right">
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                  {rb.status}
                </span>
                {rb.estimatedCost !== undefined && (
                  <div className="text-xs text-slate-600 mt-1.5">
                    Est. Quote: <strong>{formatINR(rb.estimatedCost)}</strong>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {wishlistedPhones.map((p) => (
            <ProductCard key={p.id} phone={p} />
          ))}
          {wishlistedAccessories.map((a) => (
            <AccessoryCard key={a.id} accessory={a} />
          ))}
          {wishlistIds.length === 0 && (
            <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              Your wishlist is empty.
            </div>
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {currentUser.addresses.map((addr) => (
              <div key={addr.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex justify-between items-start">
                <div className="text-sm">
                  <div className="font-bold text-slate-900">{addr.fullName}</div>
                  <div className="text-slate-600">{addr.addressLine1}</div>
                  <div className="text-slate-600">
                    {addr.city}, {addr.state} — {addr.pincode}
                  </div>
                </div>
                <button
                  onClick={() => removeAddress(addr.id)}
                  className="text-rose-500 p-1.5 hover:bg-rose-50 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addAddress({
                fullName: currentUser.fullName,
                phone: currentUser.phone,
                addressLine1: addrLine1,
                city,
                state: stateName,
                pincode,
                isDefault: currentUser.addresses.length === 0,
              });
              setAddrLine1('');
              setCity('');
              setStateName('');
              setPincode('');
            }}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
          >
            <h3 className="font-bold text-sm text-slate-900">Add New Address</h3>
            <input
              type="text"
              required
              value={addrLine1}
              onChange={(e) => setAddrLine1(e.target.value)}
              placeholder="House / Street Address"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="State"
                className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <input
              type="text"
              required
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
              placeholder="6-Digit PIN Code"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold cursor-pointer"
            >
              Save Address
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
