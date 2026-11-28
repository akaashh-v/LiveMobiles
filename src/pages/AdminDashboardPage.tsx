import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Headphones,
  ImagePlus,
  Layers,
  Package,
  Plus,
  Settings,
  Shield,
  Smartphone as PhoneIcon,
  Tag,
  Trash2,
  Upload,
  Wrench,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ACCESSORY_CATEGORIES } from '../data/seedData';
import { uploadImageFile } from '../lib/supabase';
import {
  REPAIR_STATUS_FLOW,
  type Accessory,
  type Brand,
  type Coupon,
  type OrderStatus,
  type RepairStatus,
  type Smartphone,
} from '../types';
import { formatDateIN, formatINR, generateId, parseCsvRows, slugify } from '../utils/format';

type AdminTab = 'overview' | 'phones' | 'accessories' | 'brands' | 'repairs' | 'orders' | 'offers';

export const AdminDashboardPage: React.FC = () => {
  const {
    currentUser,
    loginDemoAdmin,
    smartphones,
    accessories,
    brands,
    orders,
    repairBookings,
    coupons,
    storeSettings,
    saveBrand,
    deleteBrand,
    saveSmartphone,
    deleteSmartphone,
    bulkImportSmartphones,
    saveAccessory,
    deleteAccessory,
    updateRepairBooking,
    updateOrderStatus,
    saveCoupon,
    deleteCoupon,
    updateStoreSettings,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');

  // Smartphone form
  const [phoneFormOpen, setPhoneFormOpen] = useState(false);
  const [pName, setPName] = useState('');
  const [pBrandId, setPBrandId] = useState(brands[0]?.id || '');
  const [pRam, setPRam] = useState(8);
  const [pStorage, setPStorage] = useState(128);
  const [pColor, setPColor] = useState('Midnight Black');
  const [pPrice, setPPrice] = useState(24999);
  const [pOrigPrice, setPOrigPrice] = useState(29999);
  const [pStock, setPStock] = useState(10);
  const [pProcessor, setPProcessor] = useState('Snapdragon 7 Gen 3');
  const [pDisplay, setPDisplay] = useState('6.7" AMOLED 120Hz');
  const [pCamera, setPCamera] = useState('50MP OIS + 8MP');
  const [pBattery, setPBattery] = useState(5000);
  const [pImageUrl, setPImageUrl] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);

  // Brand form
  const [bName, setBName] = useState('');
  const [bLogoUrl, setBLogoUrl] = useState('');
  const [bScope, setBScope] = useState<Brand['categoryScope']>('both');

  // Accessory form
  const [aName, setAName] = useState('');
  const [aBrandName, setABrandName] = useState('Anker');
  const [aCategory, setACategory] = useState<string>(ACCESSORY_CATEGORIES[0]);
  const [aPrice, setAPrice] = useState(999);
  const [aOrigPrice, setAOrigPrice] = useState(1499);
  const [aStock, setAStock] = useState(20);
  const [aImg, setAImg] = useState('');

  // Coupon form
  const [cCode, setCCode] = useState('');
  const [cType, setCType] = useState<'flat' | 'percent'>('flat');
  const [cValue, setCValue] = useState(500);
  const [cMinOrder, setCMinOrder] = useState(5000);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <Shield className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Admin Access Required</h1>
          <p className="text-sm text-slate-500">
            Sign in with an administrator account to manage inventory, brands, orders, and repair
            bookings.
          </p>
          <button
            onClick={loginDemoAdmin}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm cursor-pointer"
          >
            Sign In as Demo Store Owner (Admin)
          </button>
        </div>
      </div>
    );
  }

  const totalSales = orders.reduce((s, o) => s + o.totalAmount, 0);
  const pendingOrders = orders.filter((o) => o.orderStatus !== 'delivered' && o.orderStatus !== 'cancelled').length;
  const completedRepairs = repairBookings.filter(
    (r) => r.status === 'Repair Completed' || r.status === 'Delivered' || r.status === 'Ready for Pickup'
  ).length;
  const lowStockPhones = smartphones.filter((p) => p.variants.some((v) => v.stockQty <= 5));
  const lowStockAcc = accessories.filter((a) => a.stockQty <= 5);

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const url = await uploadImageFile(file);
      setter(url);
    } finally {
      setUploadingImg(false);
    }
  };

  const handleCreatePhone = (e: React.FormEvent) => {
    e.preventDefault();
    const brand = brands.find((b) => b.id === pBrandId) || brands[0];
    const id = generateId('phone');
    const newPhone: Smartphone = {
      id,
      brandId: brand.id,
      brandName: brand.name,
      name: pName.trim(),
      slug: slugify(`${brand.name}-${pName}-${Date.now().toString().slice(-4)}`),
      description: `${brand.name} ${pName} with ${pProcessor} processor and ${pDisplay} display.`,
      keyFeatures: [pDisplay, pProcessor, pCamera, `${pBattery}mAh Battery`],
      images: [
        {
          id: generateId('img'),
          url: pImageUrl.trim(),
          colorName: pColor,
          alt: pName,
          isPrimary: true,
        },
      ],
      variants: [
        {
          id: generateId('var'),
          sku: `${brand.name.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-5)}`,
          ramGb: pRam,
          storageGb: pStorage,
          colorName: pColor,
          colorHex: '#1E293B',
          price: pPrice,
          originalPrice: pOrigPrice,
          stockQty: pStock,
          isAvailable: true,
        },
      ],
      displaySpec: pDisplay,
      screenSizeInches: 6.7,
      processor: pProcessor,
      rearCamera: pCamera,
      frontCamera: '16MP',
      batteryMah: pBattery,
      chargingSpeed: '67W Fast Charge',
      os: brand.name === 'Apple' ? 'iOS 18' : 'Android 14',
      networkSupport: '5G',
      warrantyInfo: `1 Year ${brand.name} Official Warranty`,
      rating: 4.5,
      reviewCount: 0,
      isFeatured: true,
      isBestseller: false,
      isActive: true,
      stockVerified: true,
      createdAt: new Date().toISOString(),
    };
    saveSmartphone(newPhone);
    setPName('');
    setPImageUrl('');
    setPhoneFormOpen(false);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const rows = parseCsvRows(text);
    const imported: Smartphone[] = rows
      .filter((r) => r.name && r.brand && r.price)
      .map((r) => {
        const brandObj = brands.find((b) => b.name.toLowerCase() === r.brand.toLowerCase()) || brands[0];
        const price = Number(r.price) || 19999;
        const orig = Number(r.originalPrice) || price;
        return {
          id: generateId('phone'),
          brandId: brandObj.id,
          brandName: r.brand,
          name: r.name,
          slug: slugify(`${r.brand}-${r.name}-${Math.random().toString(36).slice(2, 6)}`),
          description: r.description || `${r.brand} ${r.name}`,
          keyFeatures: [r.display || 'AMOLED Display', r.processor || '5G Processor'],
          images: [{ id: generateId('img'), url: r.imageUrl || '', alt: r.name, isPrimary: true }],
          variants: [
            {
              id: generateId('var'),
              sku: `CSV-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
              ramGb: Number(r.ramGb) || 8,
              storageGb: Number(r.storageGb) || 128,
              colorName: r.color || 'Black',
              colorHex: '#1E293B',
              price,
              originalPrice: orig,
              stockQty: Number(r.stockQty) || 5,
              isAvailable: true,
            },
          ],
          displaySpec: r.display || '6.6" FHD+ AMOLED',
          screenSizeInches: 6.6,
          processor: r.processor || '5G Octa-Core',
          rearCamera: r.camera || '50MP OIS',
          frontCamera: '16MP',
          batteryMah: Number(r.batteryMah) || 5000,
          chargingSpeed: '45W Fast Charge',
          os: r.os || 'Android 14',
          networkSupport: '5G',
          warrantyInfo: '1 Year Manufacturer Warranty',
          rating: 4.5,
          reviewCount: 0,
          isFeatured: false,
          isBestseller: false,
          isActive: true,
          stockVerified: true,
          createdAt: new Date().toISOString(),
        };
      });
    if (imported.length > 0) bulkImportSmartphones(imported);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Store Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Manage smartphones, accessories, brands, orders, repair jobs & offers
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {(
          [
            ['overview', 'Overview', BarChart3],
            ['phones', `Smartphones (${smartphones.length})`, PhoneIcon],
            ['accessories', `Accessories (${accessories.length})`, Headphones],
            ['brands', `Brands (${brands.length})`, Layers],
            ['repairs', `Repairs (${repairBookings.length})`, Wrench],
            ['orders', `Orders (${orders.length})`, Package],
            ['offers', 'Offers & Settings', Settings],
          ] as Array<[AdminTab, string, React.ElementType]>
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
              tab === key
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Sales', value: formatINR(totalSales), sub: `${orders.length} orders` },
              { label: 'Pending Orders', value: String(pendingOrders), sub: 'Needs fulfillment' },
              { label: 'Active Products', value: String(smartphones.length + accessories.length), sub: `${smartphones.length} phones, ${accessories.length} acc.` },
              { label: 'Repair Bookings', value: String(repairBookings.length), sub: `${completedRepairs} completed` },
            ].map((stat) => (
              <div key={stat.label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <div className="text-xs font-semibold text-slate-500">{stat.label}</div>
                <div className="text-2xl font-extrabold text-slate-900 mt-1">{stat.value}</div>
                <div className="text-xs text-indigo-600 font-medium mt-1">{stat.sub}</div>
              </div>
            ))}
          </div>

          {/* Low Stock Alerts */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6">
            <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Low Stock Alerts (≤ 5 units)
            </h2>
            {lowStockPhones.length === 0 && lowStockAcc.length === 0 ? (
              <p className="text-sm text-slate-500">All products have healthy stock levels.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                {lowStockPhones.map((p) => (
                  <div key={p.id} className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                    <div className="font-bold text-slate-900">{p.brandName} {p.name}</div>
                    <div className="text-xs text-amber-800">
                      Min variant stock: {Math.min(...p.variants.map((v) => v.stockQty))} units
                    </div>
                  </div>
                ))}
                {lowStockAcc.map((a) => (
                  <div key={a.id} className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                    <div className="font-bold text-slate-900">{a.name}</div>
                    <div className="text-xs text-amber-800">Stock: {a.stockQty} units</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SMARTPHONES TAB */}
      {tab === 'phones' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setPhoneFormOpen((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add New Smartphone
            </button>

            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer">
              <Upload className="w-4 h-4" />
              Bulk Import CSV
              <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
            </label>
          </div>

          {phoneFormOpen && (
            <form onSubmit={handleCreatePhone} className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
              <h3 className="font-bold text-slate-900">Add Smartphone</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={pBrandId}
                  onChange={(e) => setPBrandId(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Model Name (e.g. Galaxy S25)"
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={pColor}
                  onChange={(e) => setPColor(e.target.value)}
                  placeholder="Color Name"
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="number"
                  value={pRam}
                  onChange={(e) => setPRam(Number(e.target.value))}
                  placeholder="RAM (GB)"
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="number"
                  value={pStorage}
                  onChange={(e) => setPStorage(Number(e.target.value))}
                  placeholder="Storage (GB)"
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="number"
                  value={pStock}
                  onChange={(e) => setPStock(Number(e.target.value))}
                  placeholder="Stock Qty"
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="number"
                  value={pPrice}
                  onChange={(e) => setPPrice(Number(e.target.value))}
                  placeholder="Selling Price (INR)"
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="number"
                  value={pOrigPrice}
                  onChange={(e) => setPOrigPrice(Number(e.target.value))}
                  placeholder="Original MRP (INR)"
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="number"
                  value={pBattery}
                  onChange={(e) => setPBattery(Number(e.target.value))}
                  placeholder="Battery (mAh)"
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={pProcessor}
                  onChange={(e) => setPProcessor(e.target.value)}
                  placeholder="Processor"
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={pDisplay}
                  onChange={(e) => setPDisplay(e.target.value)}
                  placeholder="Display Spec"
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={pCamera}
                  onChange={(e) => setPCamera(e.target.value)}
                  placeholder="Rear Camera"
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="url"
                  value={pImageUrl}
                  onChange={(e) => setPImageUrl(e.target.value)}
                  placeholder="Product Image URL or upload file →"
                  className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer">
                  <ImagePlus className="w-4 h-4" />
                  {uploadingImg ? 'Uploading...' : 'Upload Image'}
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, setPImageUrl)} className="hidden" />
                </label>
                <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold cursor-pointer">
                  Save Product
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-4">Smartphone</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {smartphones.map((p) => {
                  const v = p.variants[0];
                  return (
                    <tr key={p.id}>
                      <td className="p-4 font-semibold text-slate-900">
                        {p.brandName} {p.name}
                        <div className="text-xs text-slate-500 font-normal">
                          {p.variants.length} variant(s)
                        </div>
                      </td>
                      <td className="p-4">{v ? formatINR(v.price) : '—'}</td>
                      <td className="p-4">{p.variants.reduce((s, vr) => s + vr.stockQty, 0)}</td>
                      <td className="p-4">
                        <button
                          onClick={() => saveSmartphone({ ...p, isActive: !p.isActive })}
                          className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                            p.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {p.isActive ? 'Active' : 'Hidden'}
                        </button>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => deleteSmartphone(p.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ACCESSORIES TAB */}
      {tab === 'accessories' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const acc: Accessory = {
                id: generateId('acc'),
                brandName: aBrandName,
                categoryName: aCategory,
                name: aName.trim(),
                slug: slugify(`${aName}-${Date.now().toString().slice(-4)}`),
                description: `${aBrandName} ${aName} (${aCategory})`,
                specifications: { Category: aCategory },
                compatibility: 'Universal Smartphones',
                price: aPrice,
                originalPrice: aOrigPrice,
                discountPercent: 0,
                stockQty: aStock,
                images: aImg ? [aImg] : [],
                rating: 4.5,
                reviewCount: 0,
                isFeatured: false,
                isActive: true,
                createdAt: new Date().toISOString(),
              };
              saveAccessory(acc);
              setAName('');
              setAImg('');
            }}
            className="bg-white rounded-3xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            <input
              type="text"
              required
              value={aName}
              onChange={(e) => setAName(e.target.value)}
              placeholder="Accessory Name"
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              required
              value={aBrandName}
              onChange={(e) => setABrandName(e.target.value)}
              placeholder="Brand"
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <select
              value={aCategory}
              onChange={(e) => setACategory(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              {ACCESSORY_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="number"
              value={aPrice}
              onChange={(e) => setAPrice(Number(e.target.value))}
              placeholder="Price (INR)"
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="number"
              value={aOrigPrice}
              onChange={(e) => setAOrigPrice(Number(e.target.value))}
              placeholder="MRP (INR)"
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="number"
              value={aStock}
              onChange={(e) => setAStock(Number(e.target.value))}
              placeholder="Stock Qty"
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="url"
              value={aImg}
              onChange={(e) => setAImg(e.target.value)}
              placeholder="Image URL"
              className="sm:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold cursor-pointer">
              + Add Accessory
            </button>
          </form>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accessories.map((a) => (
                  <tr key={a.id}>
                    <td className="p-4 font-semibold text-slate-900">{a.name}</td>
                    <td className="p-4 text-slate-600">{a.categoryName}</td>
                    <td className="p-4">{formatINR(a.price)}</td>
                    <td className="p-4">{a.stockQty}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => deleteAccessory(a.id)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BRANDS TAB */}
      {tab === 'brands' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveBrand({
                id: generateId('brand'),
                name: bName.trim(),
                slug: slugify(bName),
                logoUrl: bLogoUrl.trim(),
                categoryScope: bScope,
                isActive: true,
                sortOrder: brands.length + 1,
              });
              setBName('');
              setBLogoUrl('');
            }}
            className="bg-white rounded-3xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <input
              type="text"
              required
              value={bName}
              onChange={(e) => setBName(e.target.value)}
              placeholder="New Brand Name (e.g. CMF)"
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="url"
              value={bLogoUrl}
              onChange={(e) => setBLogoUrl(e.target.value)}
              placeholder="Brand Logo URL (optional)"
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <select
              value={bScope}
              onChange={(e) => setBScope(e.target.value as Brand['categoryScope'])}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="both">Smartphones & Accessories</option>
              <option value="smartphones">Smartphones Only</option>
              <option value="accessories">Accessories Only</option>
            </select>
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold cursor-pointer">
              + Add Brand
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {brands.map((b) => (
              <div key={b.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">{b.name}</div>
                  <div className="text-xs text-slate-500">{b.categoryScope}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => saveBrand({ ...b, isActive: !b.isActive })}
                    className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                      b.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {b.isActive ? 'Active' : 'Inactive'}
                  </button>
                  <button
                    onClick={() => deleteBrand(b.id)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REPAIRS TAB */}
      {tab === 'repairs' && (
        <div className="space-y-4">
          {repairBookings.map((rb) => (
            <div key={rb.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <span className="font-mono font-bold text-sm text-indigo-700">{rb.bookingCode}</span>
                  <h3 className="font-bold text-slate-900">
                    {rb.brandName} {rb.deviceModel} — {rb.problemCategory}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Customer: {rb.customerName} ({rb.mobileNumber}) • Date: {rb.preferredDate}
                  </p>
                  <p className="text-xs text-slate-700 mt-1">{rb.problemDescription}</p>
                </div>

                <div className="flex flex-col gap-2 min-w-[220px]">
                  <select
                    value={rb.status}
                    onChange={(e) =>
                      updateRepairBooking(rb.id, { status: e.target.value as RepairStatus })
                    }
                    className="px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-slate-50"
                  >
                    {REPAIR_STATUS_FLOW.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                <input
                  type="text"
                  defaultValue={rb.inspectionNotes || ''}
                  onBlur={(e) => updateRepairBooking(rb.id, { inspectionNotes: e.target.value })}
                  placeholder="Inspection notes..."
                  className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
                <input
                  type="number"
                  defaultValue={rb.estimatedCost ?? ''}
                  onBlur={(e) =>
                    updateRepairBooking(rb.id, {
                      estimatedCost: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  placeholder="Estimated Cost (INR)"
                  className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
                <input
                  type="number"
                  defaultValue={rb.finalCost ?? ''}
                  onBlur={(e) =>
                    updateRepairBooking(rb.id, {
                      finalCost: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  placeholder="Final Cost (INR)"
                  className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              No customer orders yet.
            </div>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap justify-between gap-4">
                <div>
                  <div className="font-mono font-bold text-sm text-indigo-700">{ord.orderNumber}</div>
                  <div className="font-bold text-slate-900">
                    {ord.customerName} ({ord.customerPhone}) — {formatINR(ord.totalAmount)}
                  </div>
                  <div className="text-xs text-slate-500">
                    {ord.shippingAddress.addressLine1}, {ord.shippingAddress.city} ({ord.pincode}) •{' '}
                    {formatDateIN(ord.createdAt)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={ord.orderStatus}
                    onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                    className="px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-slate-50"
                  >
                    {['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'].map((s) => (
                      <option key={s} value={s}>{s.toUpperCase()}</option>
                    ))}
                  </select>
                  <select
                    value={ord.paymentStatus}
                    onChange={(e) =>
                      updateOrderStatus(ord.id, ord.orderStatus, e.target.value as typeof ord.paymentStatus)
                    }
                    className="px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-slate-50"
                  >
                    {['pending', 'paid', 'failed', 'refunded'].map((s) => (
                      <option key={s} value={s}>Pay: {s.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* OFFERS & SETTINGS TAB */}
      {tab === 'offers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Tag className="w-4 h-4 text-indigo-600" />
              Coupon Codes
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const c: Coupon = {
                  id: generateId('cpn'),
                  code: cCode.trim().toUpperCase(),
                  description: `${cType === 'flat' ? `₹${cValue}` : `${cValue}%`} off min ₹${cMinOrder}`,
                  discountType: cType,
                  discountValue: cValue,
                  minOrderAmount: cMinOrder,
                  isActive: true,
                };
                saveCoupon(c);
                setCCode('');
              }}
              className="grid grid-cols-2 gap-2"
            >
              <input
                type="text"
                required
                value={cCode}
                onChange={(e) => setCCode(e.target.value)}
                placeholder="Code (e.g. DIWALI1000)"
                className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
              <select
                value={cType}
                onChange={(e) => setCType(e.target.value as 'flat' | 'percent')}
                className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
              >
                <option value="flat">Flat INR (₹)</option>
                <option value="percent">Percent (%)</option>
              </select>
              <input
                type="number"
                value={cValue}
                onChange={(e) => setCValue(Number(e.target.value))}
                placeholder="Value"
                className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
              <input
                type="number"
                value={cMinOrder}
                onChange={(e) => setCMinOrder(Number(e.target.value))}
                placeholder="Min Order (₹)"
                className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
              <button type="submit" className="col-span-2 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer">
                Create Coupon
              </button>
            </form>

            <div className="space-y-2">
              {coupons.map((c) => (
                <div key={c.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center text-xs">
                  <div>
                    <strong className="text-indigo-700">{c.code}</strong> — {c.description}
                  </div>
                  <button onClick={() => deleteCoupon(c.id)} className="text-rose-500 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
            <h2 className="font-bold text-slate-900">Store & WhatsApp Settings</h2>
            <input
              type="text"
              value={storeSettings.storeName}
              onChange={(e) => updateStoreSettings({ ...storeSettings, storeName: e.target.value })}
              placeholder="Store Name"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              value={storeSettings.whatsappNumber}
              onChange={(e) => updateStoreSettings({ ...storeSettings, whatsappNumber: e.target.value })}
              placeholder="WhatsApp Number (e.g. 919876543210)"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              value={storeSettings.upiId}
              onChange={(e) => updateStoreSettings({ ...storeSettings, upiId: e.target.value })}
              placeholder="Store UPI ID"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              value={storeSettings.address}
              onChange={(e) => updateStoreSettings({ ...storeSettings, address: e.target.value })}
              placeholder="Store Address"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};
