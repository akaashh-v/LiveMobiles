import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ACCESSORIES,
  INITIAL_BANNERS,
  INITIAL_BRANDS,
  INITIAL_COUPONS,
  INITIAL_REPAIR_BOOKINGS,
  INITIAL_REPAIR_SERVICES,
  INITIAL_REVIEWS,
  INITIAL_SMARTPHONES,
  DEFAULT_STORE_SETTINGS,
} from '../data/seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  Accessory,
  Address,
  Banner,
  Brand,
  CartItem,
  Coupon,
  Order,
  OrderStatus,
  RepairBooking,
  RepairService,
  RepairStatus,
  Review,
  Smartphone,
  StoreSettings,
  UserProfile,
} from '../types';
import { generateId } from '../utils/format';

const STORAGE_KEYS = {
  BRANDS: 'cc_brands_v1',
  PHONES: 'cc_phones_v2',
  ACCESSORIES: 'cc_accessories_v3',
  CART: 'cc_cart_v1',
  WISHLIST: 'cc_wishlist_v1',
  ORDERS: 'cc_orders_v1',
  REPAIRS: 'cc_repairs_v1',
  COUPONS: 'cc_coupons_v1',
  BANNERS: 'cc_banners_v2',
  REVIEWS: 'cc_reviews_v1',
  USER: 'cc_user_v1',
  SETTINGS: 'cc_settings_v2',
  DARK_MODE: 'cc_dark_mode_v1',
};

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface StoreContextValue {
  brands: Brand[];
  smartphones: Smartphone[];
  accessories: Accessory[];
  repairServices: RepairService[];
  repairBookings: RepairBooking[];
  orders: Order[];
  coupons: Coupon[];
  banners: Banner[];
  reviews: Review[];
  cart: CartItem[];
  wishlistIds: string[];
  currentUser: UserProfile | null;
  storeSettings: StoreSettings;
  supabaseEnabled: boolean;

  // Cart & Wishlist
  addToCart: (item: CartItem) => void;
  updateCartQty: (cartKey: string, qty: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  toggleWishlist: (itemId: string) => void;
  isWishlisted: (itemId: string) => boolean;

  // Customer Checkout & Orders
  placeOrder: (payload: Omit<Order, 'id' | 'orderNumber' | 'createdAt'>) => Order;
  updateOrderStatus: (orderId: string, orderStatus: OrderStatus, paymentStatus?: Order['paymentStatus']) => void;

  // Repair Bookings
  createRepairBooking: (payload: {
    customerName: string;
    mobileNumber: string;
    brandName: string;
    deviceModel: string;
    problemCategory: string;
    problemDescription: string;
    preferredDate: string;
    additionalNotes?: string;
  }) => RepairBooking;
  updateRepairBooking: (
    bookingId: string,
    updates: {
      status?: RepairStatus;
      inspectionNotes?: string;
      estimatedCost?: number;
      finalCost?: number;
      statusNote?: string;
    }
  ) => void;
  findRepairBooking: (bookingCode: string, mobileNumber: string) => RepairBooking | undefined;

  // Auth & Profile
  loginUser: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signupUser: (fullName: string, email: string, phone: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginDemoCustomer: () => void;
  loginDemoAdmin: () => void;
  logoutUser: () => Promise<void>;
  darkMode: boolean;
  toggleDarkMode: () => void;
  addAddress: (address: Omit<Address, 'id'>) => void;
  removeAddress: (addressId: string) => void;
  addReview: (review: Omit<Review, 'id' | 'createdAt'>) => void;

  // Admin Management
  saveBrand: (brand: Brand) => void;
  deleteBrand: (brandId: string) => void;
  saveSmartphone: (phone: Smartphone) => void;
  deleteSmartphone: (phoneId: string) => void;
  bulkImportSmartphones: (phones: Smartphone[]) => void;
  saveAccessory: (acc: Accessory) => void;
  deleteAccessory: (accId: string) => void;
  saveCoupon: (coupon: Coupon) => void;
  deleteCoupon: (couponId: string) => void;
  saveBanner: (banner: Banner) => void;
  deleteBanner: (bannerId: string) => void;
  updateStoreSettings: (settings: StoreSettings) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [brands, setBrands] = useState<Brand[]>(() => loadState(STORAGE_KEYS.BRANDS, INITIAL_BRANDS));
  const [smartphones, setSmartphones] = useState<Smartphone[]>(() => loadState(STORAGE_KEYS.PHONES, INITIAL_SMARTPHONES));
  const [accessories, setAccessories] = useState<Accessory[]>(() => loadState(STORAGE_KEYS.ACCESSORIES, INITIAL_ACCESSORIES));
  const [repairServices] = useState<RepairService[]>(INITIAL_REPAIR_SERVICES);
  const [repairBookings, setRepairBookings] = useState<RepairBooking[]>(() =>
    loadState(STORAGE_KEYS.REPAIRS, INITIAL_REPAIR_BOOKINGS)
  );
  const [orders, setOrders] = useState<Order[]>(() => loadState(STORAGE_KEYS.ORDERS, []));
  const [coupons, setCoupons] = useState<Coupon[]>(() => loadState(STORAGE_KEYS.COUPONS, INITIAL_COUPONS));
  const [banners, setBanners] = useState<Banner[]>(() => loadState(STORAGE_KEYS.BANNERS, INITIAL_BANNERS));
  const [reviews, setReviews] = useState<Review[]>(() => loadState(STORAGE_KEYS.REVIEWS, INITIAL_REVIEWS));
  const [cart, setCart] = useState<CartItem[]>(() => loadState(STORAGE_KEYS.CART, []));
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => loadState(STORAGE_KEYS.WISHLIST, []));
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => loadState(STORAGE_KEYS.USER, null));
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() =>
    loadState(STORAGE_KEYS.SETTINGS, DEFAULT_STORE_SETTINGS)
  );
  const [darkMode, setDarkMode] = useState<boolean>(() => loadState(STORAGE_KEYS.DARK_MODE, false));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem(STORAGE_KEYS.DARK_MODE, JSON.stringify(darkMode));
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  // Persist to localStorage
  useEffect(() => localStorage.setItem(STORAGE_KEYS.BRANDS, JSON.stringify(brands)), [brands]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.PHONES, JSON.stringify(smartphones)), [smartphones]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.ACCESSORIES, JSON.stringify(accessories)), [accessories]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.REPAIRS, JSON.stringify(repairBookings)), [repairBookings]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(coupons)), [coupons]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.BANNERS, JSON.stringify(banners)), [banners]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews)), [reviews]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlistIds)), [wishlistIds]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser)), [currentUser]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(storeSettings)), [storeSettings]);

  // Cart & Wishlist
  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.cartKey === item.cartKey);
      if (existing) {
        return prev.map((c) =>
          c.cartKey === item.cartKey
            ? { ...c, quantity: Math.min(c.quantity + item.quantity, c.maxStock) }
            : c
        );
      }
      return [...prev, item];
    });
  };

  const updateCartQty = (cartKey: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(cartKey);
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.cartKey === cartKey ? { ...c, quantity: Math.min(qty, c.maxStock) } : c))
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (itemId: string) => {
    setWishlistIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const isWishlisted = (itemId: string) => wishlistIds.includes(itemId);

  // Orders
  const placeOrder = (payload: Omit<Order, 'id' | 'orderNumber' | 'createdAt'>): Order => {
    const orderNumber = `CC-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder: Order = {
      ...payload,
      id: generateId('ord'),
      orderNumber,
      userId: currentUser?.id,
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [newOrder, ...prev]);

    // Deduct stock locally
    payload.items.forEach((item) => {
      if (item.itemType === 'smartphone' && item.variantId) {
        setSmartphones((prev) =>
          prev.map((p) =>
            p.id === item.productId
              ? {
                  ...p,
                  variants: p.variants.map((v) =>
                    v.id === item.variantId
                      ? { ...v, stockQty: Math.max(0, v.stockQty - item.quantity) }
                      : v
                  ),
                }
              : p
          )
        );
      } else if (item.itemType === 'accessory') {
        setAccessories((prev) =>
          prev.map((a) =>
            a.id === item.productId ? { ...a, stockQty: Math.max(0, a.stockQty - item.quantity) } : a
          )
        );
      }
    });

    if (supabase) {
      supabase
        .from('orders')
        .insert({
          order_number: newOrder.orderNumber,
          user_id: currentUser?.id ?? null,
          customer_name: newOrder.customerName,
          customer_phone: newOrder.customerPhone,
          customer_email: newOrder.customerEmail ?? null,
          shipping_address: newOrder.shippingAddress,
          pincode: newOrder.pincode,
          subtotal: newOrder.subtotal,
          discount_amount: newOrder.discountAmount,
          coupon_code: newOrder.couponCode ?? null,
          total_amount: newOrder.totalAmount,
          payment_method: newOrder.paymentMethod,
          payment_status: newOrder.paymentStatus,
          order_status: newOrder.orderStatus,
        })
        .then(() => undefined);
    }

    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (
    orderId: string,
    orderStatus: OrderStatus,
    paymentStatus?: Order['paymentStatus']
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, orderStatus, paymentStatus: paymentStatus ?? o.paymentStatus }
          : o
      )
    );
  };

  // Repair Bookings
  const createRepairBooking: StoreContextValue['createRepairBooking'] = (payload) => {
    const now = new Date().toISOString();
    const bookingCode = `REP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newBooking: RepairBooking = {
      id: generateId('rb'),
      bookingCode,
      userId: currentUser?.id,
      customerName: payload.customerName,
      mobileNumber: payload.mobileNumber,
      brandName: payload.brandName,
      deviceModel: payload.deviceModel,
      problemCategory: payload.problemCategory,
      problemDescription: payload.problemDescription,
      preferredDate: payload.preferredDate,
      additionalNotes: payload.additionalNotes,
      status: 'Booking Received',
      history: [{ status: 'Booking Received', note: 'Online repair booking submitted', timestamp: now }],
      createdAt: now,
      updatedAt: now,
    };

    setRepairBookings((prev) => [newBooking, ...prev]);

    if (supabase) {
      supabase
        .from('repair_bookings')
        .insert({
          booking_code: newBooking.bookingCode,
          user_id: currentUser?.id ?? null,
          customer_name: newBooking.customerName,
          mobile_number: newBooking.mobileNumber,
          brand_name: newBooking.brandName,
          device_model: newBooking.deviceModel,
          problem_category: newBooking.problemCategory,
          problem_description: newBooking.problemDescription,
          preferred_date: newBooking.preferredDate,
          additional_notes: newBooking.additionalNotes ?? null,
          status: newBooking.status,
        })
        .then(() => undefined);
    }

    return newBooking;
  };

  const updateRepairBooking: StoreContextValue['updateRepairBooking'] = (bookingId, updates) => {
    const now = new Date().toISOString();
    setRepairBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId) return b;
        const nextStatus = updates.status ?? b.status;
        const history =
          updates.status && updates.status !== b.status
            ? [
                ...b.history,
                {
                  status: updates.status,
                  note: updates.statusNote || `Status updated to ${updates.status}`,
                  timestamp: now,
                },
              ]
            : b.history;

        return {
          ...b,
          status: nextStatus,
          inspectionNotes: updates.inspectionNotes ?? b.inspectionNotes,
          estimatedCost: updates.estimatedCost ?? b.estimatedCost,
          finalCost: updates.finalCost ?? b.finalCost,
          history,
          updatedAt: now,
        };
      })
    );
  };

  const findRepairBooking = (bookingCode: string, mobileNumber: string) => {
    const code = bookingCode.trim().toUpperCase();
    const phone = mobileNumber.replace(/\D/g, '').slice(-10);
    return repairBookings.find(
      (b) =>
        b.bookingCode.toUpperCase() === code &&
        b.mobileNumber.replace(/\D/g, '').slice(-10) === phone
    );
  };

  // Auth
  const loginUser = async (email: string, password: string) => {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        return { ok: false, error: error?.message || 'Invalid credentials' };
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      setCurrentUser({
        id: data.user.id,
        fullName: profile?.full_name || data.user.email?.split('@')[0] || 'Customer',
        email: data.user.email || email,
        phone: profile?.phone || '',
        role: profile?.role === 'admin' ? 'admin' : 'customer',
        addresses: [],
        createdAt: new Date().toISOString(),
      });
      return { ok: true };
    }

    // Local/Demo mode authentication
    if (!email.includes('@') || password.length < 4) {
      return { ok: false, error: 'Please enter a valid email and password (min 4 chars).' };
    }
    const isAdmin = email.toLowerCase() === 'admin@cellcraftmobile.in';
    setCurrentUser({
      id: isAdmin ? 'admin-local-1' : generateId('usr'),
      fullName: isAdmin ? 'Store Owner (Admin)' : email.split('@')[0],
      email,
      phone: '9876543210',
      role: isAdmin ? 'admin' : 'customer',
      addresses: [],
      createdAt: new Date().toISOString(),
    });
    return { ok: true };
  };

  const signupUser = async (fullName: string, email: string, phone: string, password: string) => {
    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, phone } },
      });
      if (error || !data.user) {
        return { ok: false, error: error?.message || 'Signup failed' };
      }
      setCurrentUser({
        id: data.user.id,
        fullName,
        email,
        phone,
        role: 'customer',
        addresses: [],
        createdAt: new Date().toISOString(),
      });
      return { ok: true };
    }

    setCurrentUser({
      id: generateId('usr'),
      fullName,
      email,
      phone,
      role: 'customer',
      addresses: [],
      createdAt: new Date().toISOString(),
    });
    return { ok: true };
  };

  const loginDemoCustomer = () => {
    setCurrentUser({
      id: 'customer-demo-1',
      fullName: 'Aarav Sharma',
      email: 'customer@livemobiles.in',
      phone: '9876543210',
      role: 'customer',
      addresses: [
        {
          id: 'addr-demo-1',
          fullName: 'Aarav Sharma',
          phone: '9876543210',
          addressLine1: '42, 12th Main, Indiranagar',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560038',
          isDefault: true,
        },
      ],
      createdAt: new Date().toISOString(),
    });
  };

  const loginDemoAdmin = () => {
    setCurrentUser({
      id: 'admin-local-1',
      fullName: 'Store Owner (Admin)',
      email: 'admin@livemobiles.in',
      phone: storeSettings.phone,
      role: 'admin',
      addresses: [],
      createdAt: new Date().toISOString(),
    });
  };

  const logoutUser = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
  };

  const addAddress = (address: Omit<Address, 'id'>) => {
    if (!currentUser) return;
    const newAddr: Address = { ...address, id: generateId('addr') };
    setCurrentUser({
      ...currentUser,
      addresses: address.isDefault
        ? [...currentUser.addresses.map((a) => ({ ...a, isDefault: false })), newAddr]
        : [...currentUser.addresses, newAddr],
    });
  };

  const removeAddress = (addressId: string) => {
    if (!currentUser) return;
    setCurrentUser({
      ...currentUser,
      addresses: currentUser.addresses.filter((a) => a.id !== addressId),
    });
  };

  const addReview = (review: Omit<Review, 'id' | 'createdAt'>) => {
    const newRev: Review = { ...review, id: generateId('rev'), createdAt: new Date().toISOString() };
    setReviews((prev) => [newRev, ...prev]);
  };

  // Admin CRUD
  const saveBrand = (brand: Brand) => {
    setBrands((prev) => {
      const exists = prev.some((b) => b.id === brand.id);
      return exists ? prev.map((b) => (b.id === brand.id ? brand : b)) : [...prev, brand];
    });
  };

  const deleteBrand = (brandId: string) => {
    setBrands((prev) => prev.filter((b) => b.id !== brandId));
  };

  const saveSmartphone = (phone: Smartphone) => {
    setSmartphones((prev) => {
      const exists = prev.some((p) => p.id === phone.id);
      return exists ? prev.map((p) => (p.id === phone.id ? phone : p)) : [phone, ...prev];
    });
  };

  const deleteSmartphone = (phoneId: string) => {
    setSmartphones((prev) => prev.filter((p) => p.id !== phoneId));
  };

  const bulkImportSmartphones = (phones: Smartphone[]) => {
    setSmartphones((prev) => [...phones, ...prev]);
  };

  const saveAccessory = (acc: Accessory) => {
    setAccessories((prev) => {
      const exists = prev.some((a) => a.id === acc.id);
      return exists ? prev.map((a) => (a.id === acc.id ? acc : a)) : [acc, ...prev];
    });
  };

  const deleteAccessory = (accId: string) => {
    setAccessories((prev) => prev.filter((a) => a.id !== accId));
  };

  const saveCoupon = (coupon: Coupon) => {
    setCoupons((prev) => {
      const exists = prev.some((c) => c.id === coupon.id);
      return exists ? prev.map((c) => (c.id === coupon.id ? coupon : c)) : [coupon, ...prev];
    });
  };

  const deleteCoupon = (couponId: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== couponId));
  };

  const saveBanner = (banner: Banner) => {
    setBanners((prev) => {
      const exists = prev.some((b) => b.id === banner.id);
      return exists ? prev.map((b) => (b.id === banner.id ? banner : b)) : [...prev, banner];
    });
  };

  const deleteBanner = (bannerId: string) => {
    setBanners((prev) => prev.filter((b) => b.id !== bannerId));
  };

  const updateStoreSettings = (settings: StoreSettings) => {
    setStoreSettings(settings);
  };

  const value = useMemo<StoreContextValue>(
    () => ({
      brands,
      smartphones,
      accessories,
      repairServices,
      repairBookings,
      orders,
      coupons,
      banners,
      reviews,
      cart,
      wishlistIds,
      currentUser,
      storeSettings,
      supabaseEnabled: isSupabaseConfigured,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      placeOrder,
      updateOrderStatus,
      createRepairBooking,
      updateRepairBooking,
      findRepairBooking,
      loginUser,
      signupUser,
      loginDemoCustomer,
      loginDemoAdmin,
      logoutUser,
      darkMode,
      toggleDarkMode,
      addAddress,
      removeAddress,
      addReview,
      saveBrand,
      deleteBrand,
      saveSmartphone,
      deleteSmartphone,
      bulkImportSmartphones,
      saveAccessory,
      deleteAccessory,
      saveCoupon,
      deleteCoupon,
      saveBanner,
      deleteBanner,
      updateStoreSettings,
    }),
    [
      brands,
      smartphones,
      accessories,
      repairServices,
      repairBookings,
      orders,
      coupons,
      banners,
      reviews,
      cart,
      wishlistIds,
      currentUser,
      storeSettings,
      darkMode,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
