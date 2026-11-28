import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Heart,
  MessageCircle,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Zap,
  ZoomIn,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, calcDiscountPercent, formatDateIN, formatINR } from '../utils/format';
import { ProductImage } from '../components/ProductImage';
import { ProductCard } from '../components/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    smartphones,
    reviews,
    addToCart,
    toggleWishlist,
    isWishlisted,
    addReview,
    currentUser,
    storeSettings,
  } = useStore();

  const phone = smartphones.find((p) => p.slug === slug);

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [pincode, setPincode] = useState('');
  const [deliveryMsg, setDeliveryMsg] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Review form
  const [revName, setRevName] = useState(currentUser?.fullName || '');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');

  useEffect(() => {
    if (phone && phone.variants.length > 0) {
      setSelectedVariantId(phone.variants[0].id);
      setSelectedImageIdx(0);
    }
  }, [phone]);

  if (!phone) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Smartphone Not Found</h1>
        <Link to="/smartphones" className="mt-4 inline-block text-indigo-600 font-semibold">
          ← Back to Smartphones
        </Link>
      </div>
    );
  }

  const activeVariant =
    phone.variants.find((v) => v.id === selectedVariantId) || phone.variants[0];
  const discount = calcDiscountPercent(activeVariant.price, activeVariant.originalPrice);
  const inStock = activeVariant.stockQty > 0 && activeVariant.isAvailable;
  const wishlisted = isWishlisted(phone.id);

  // Unique colors & RAM/Storage combinations
  const uniqueColors = Array.from(
    new Map(phone.variants.map((v) => [v.colorName, v.colorHex])).entries()
  );
  const uniqueSpecs = Array.from(
    new Map(phone.variants.map((v) => [`${v.ramGb}-${v.storageGb}`, { ram: v.ramGb, storage: v.storageGb }])).values()
  );

  const handleSelectColor = (colorName: string) => {
    const match =
      phone.variants.find(
        (v) =>
          v.colorName === colorName &&
          v.ramGb === activeVariant.ramGb &&
          v.storageGb === activeVariant.storageGb
      ) || phone.variants.find((v) => v.colorName === colorName);

    if (match) setSelectedVariantId(match.id);
    const imgIdx = phone.images.findIndex((i) => i.colorName === colorName);
    if (imgIdx >= 0) setSelectedImageIdx(imgIdx);
  };

  const handleSelectSpec = (ram: number, storage: number) => {
    const match =
      phone.variants.find(
        (v) => v.ramGb === ram && v.storageGb === storage && v.colorName === activeVariant.colorName
      ) || phone.variants.find((v) => v.ramGb === ram && v.storageGb === storage);
    if (match) setSelectedVariantId(match.id);
  };

  const currentImage = phone.images[selectedImageIdx] || phone.images[0];

  const handleAddToCart = (redirectToCheckout = false) => {
    if (!inStock) return;
    addToCart({
      cartKey: `phone:${phone.id}:${activeVariant.id}`,
      itemType: 'smartphone',
      itemId: phone.id,
      variantId: activeVariant.id,
      name: phone.name,
      brandName: phone.brandName,
      variantLabel: `${activeVariant.ramGb}GB / ${activeVariant.storageGb}GB • ${activeVariant.colorName}`,
      imageUrl: currentImage?.url || '',
      unitPrice: activeVariant.price,
      originalPrice: activeVariant.originalPrice,
      quantity: 1,
      maxStock: activeVariant.stockQty,
    });
    if (redirectToCheckout) {
      navigate('/checkout');
    } else {
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 2000);
    }
  };

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode)) {
      setDeliveryMsg('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    setDeliveryMsg(`Delivery available to ${pincode} within 2–4 business days (Free Insured Shipping).`);
  };

  const phoneReviews = reviews.filter((r) => r.productId === phone.id);
  const relatedPhones = smartphones
    .filter((p) => p.id !== phone.id && p.isActive)
    .slice(0, 4);

  const waEnquiryUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    `Hi ${storeSettings.storeName}, I'm interested in ${phone.brandName} ${phone.name} (${activeVariant.ramGb}GB/${activeVariant.storageGb}GB, ${activeVariant.colorName}) listed at ${formatINR(activeVariant.price)}. Is it available?`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav className="text-xs text-slate-500 flex items-center gap-2">
        <Link to="/" className="hover:text-indigo-600">Home</Link>
        <span>/</span>
        <Link to="/smartphones" className="hover:text-indigo-600">Smartphones</Link>
        <span>/</span>
        <Link to={`/smartphones?brand=${phone.brandName.toLowerCase()}`} className="hover:text-indigo-600">
          {phone.brandName}
        </Link>
        <span>/</span>
        <span className="text-slate-800 font-medium">{phone.name}</span>
      </nav>

      {/* Main Product Section (Flipkart-inspired 2-column layout) */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT SIDE: Image Gallery + Zoom + Action Buttons */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex flex-col-reverse sm:flex-row gap-3">
            {/* Thumbnails */}
            <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto sm:max-h-[420px]">
              {phone.images.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-16 h-16 shrink-0 rounded-xl border-2 p-1.5 bg-slate-50 transition-all cursor-pointer ${
                    idx === selectedImageIdx
                      ? 'border-indigo-600 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <ProductImage src={img.url} alt={img.alt} brand={phone.brandName} className="w-full h-full object-contain" />
                </button>
              ))}
            </div>

            {/* Primary Image */}
            <div
              onClick={() => setZoomed((z) => !z)}
              className="relative flex-1 bg-slate-50 rounded-2xl border border-slate-200/70 h-80 sm:h-[420px] flex items-center justify-center p-6 overflow-hidden cursor-zoom-in"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(phone.id);
                }}
                className="absolute top-3 right-3 z-10 p-2.5 rounded-full bg-white shadow-sm border border-slate-200 text-slate-500 hover:text-rose-500 cursor-pointer"
                aria-label="Add to Wishlist"
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>

              <span className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/80 text-[11px] font-medium text-slate-600 border border-slate-200">
                <ZoomIn className="w-3.5 h-3.5" />
                {zoomed ? 'Click to reset' : 'Click to zoom'}
              </span>

              <div className={`transition-transform duration-300 w-full h-full flex items-center justify-center ${zoomed ? 'scale-125' : 'scale-100'}`}>
                <ProductImage
                  src={currentImage?.url}
                  alt={phone.name}
                  brand={phone.brandName}
                  className="max-h-full w-auto object-contain"
                />
              </div>
            </div>
          </div>

          {/* Primary CTAs */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => handleAddToCart(false)}
              disabled={!inStock}
              className="py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              {addedFeedback ? 'Added to Cart!' : 'ADD TO CART'}
            </button>
            <button
              onClick={() => handleAddToCart(true)}
              disabled={!inStock}
              className="py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              BUY NOW
            </button>
          </div>
        </div>

        {/* RIGHT SIDE: Details, Variants, Offers, Delivery */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              {phone.brandName}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {phone.name} ({activeVariant.colorName}, {activeVariant.storageGb} GB) ({activeVariant.ramGb} GB RAM)
            </h1>

            <div className="flex items-center gap-3 mt-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                {phone.rating.toFixed(1)} <Star className="w-3.5 h-3.5 fill-white" />
              </span>
              <span className="text-sm text-slate-500">
                {phone.reviewCount} Ratings & {phoneReviews.length} Reviews
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                {phone.networkSupport} Supported
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/70">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-extrabold text-slate-900">
                {formatINR(activeVariant.price)}
              </span>
              {activeVariant.originalPrice > activeVariant.price && (
                <>
                  <span className="text-base text-slate-400 line-through">
                    {formatINR(activeVariant.originalPrice)}
                  </span>
                  <span className="text-sm font-bold text-emerald-600">{discount}% off</span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">Inclusive of all taxes • GST Invoice Available</p>
          </div>

          {/* Color Selection */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Colour: <span className="text-slate-900">{activeVariant.colorName}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {uniqueColors.map(([colorName, hex]) => {
                const selected = activeVariant.colorName === colorName;
                return (
                  <button
                    key={colorName}
                    onClick={() => handleSelectColor(colorName)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/60 text-indigo-900 ring-1 ring-indigo-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-slate-300"
                      style={{ backgroundColor: hex }}
                    />
                    {colorName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* RAM & Storage Variants */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              RAM & Storage Variant
            </div>
            <div className="flex flex-wrap gap-2.5">
              {uniqueSpecs.map(({ ram, storage }) => {
                const selected = activeVariant.ramGb === ram && activeVariant.storageGb === storage;
                return (
                  <button
                    key={`${ram}-${storage}`}
                    onClick={() => handleSelectSpec(ram, storage)}
                    className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      selected
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                    }`}
                  >
                    {ram} GB + {storage} GB
                  </button>
                );
              })}
            </div>
          </div>

          {/* Availability & Warranty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200">
              <CheckCircle2 className={`w-5 h-5 ${inStock ? 'text-emerald-600' : 'text-rose-500'}`} />
              <div>
                <div className="font-semibold text-slate-900">
                  {inStock ? `In Stock (${activeVariant.stockQty} units)` : 'Currently Out of Stock'}
                </div>
                <div className="text-xs text-slate-500">
                  {phone.stockVerified ? 'Verified by store inventory' : 'Check availability'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <div>
                <div className="font-semibold text-slate-900">Official Warranty</div>
                <div className="text-xs text-slate-500">{phone.warrantyInfo}</div>
              </div>
            </div>
          </div>

          {/* Delivery PIN Check */}
          <div className="border-t border-slate-100 pt-4">
            <form onSubmit={checkPincode} className="flex items-center gap-2 max-w-sm">
              <Truck className="w-4 h-4 text-slate-500 shrink-0" />
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter Delivery PIN Code (e.g. 560001)"
                className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
              >
                Check
              </button>
            </form>
            {deliveryMsg && <p className="text-xs text-emerald-700 mt-1.5 font-medium">{deliveryMsg}</p>}
          </div>

          {/* WhatsApp & Compare */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={waEnquiryUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Ask Availability / Exchange on WhatsApp
            </a>
            <Link
              to={`/compare?phones=${phone.id}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition-colors"
            >
              Compare this Smartphone →
            </Link>
          </div>
        </div>
      </div>

      {/* Key Features & Full Specifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">Highlights & Overview</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{phone.description}</p>
          <ul className="space-y-2.5 pt-2">
            {phone.keyFeatures.map((feat, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6">
          <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
            Technical Specifications
          </h2>
          <div className="divide-y divide-slate-100 text-sm">
            {[
              ['Brand', phone.brandName],
              ['Model Name', phone.name],
              ['Display', phone.displaySpec],
              ['Processor', phone.processor],
              ['Rear Camera', phone.rearCamera],
              ['Front Camera', phone.frontCamera],
              ['Battery Capacity', `${phone.batteryMah} mAh`],
              ['Charging Speed', phone.chargingSpeed],
              ['Operating System', phone.os],
              ['Network Support', phone.networkSupport],
              ['Warranty', phone.warrantyInfo],
            ].map(([label, val]) => (
              <div key={label} className="py-3 grid grid-cols-3 gap-4">
                <span className="text-slate-500 font-medium">{label}</span>
                <span className="col-span-2 text-slate-900 font-semibold">{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-6">
        <h2 className="font-display text-xl font-bold text-slate-900">
          Customer Reviews ({phoneReviews.length})
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            {phoneReviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet. Be the first to review this smartphone!</p>
            ) : (
              phoneReviews.map((r) => (
                <div key={r.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-2 py-0.5 rounded-md">
                      {r.rating} ★
                    </span>
                    <span className="text-xs text-slate-400">{formatDateIN(r.createdAt)}</span>
                  </div>
                  <div className="font-semibold text-slate-900 text-sm">{r.title}</div>
                  <p className="text-sm text-slate-600">{r.comment}</p>
                  <div className="text-xs text-slate-500 pt-1">
                    — {r.reviewerName} {r.isVerifiedPurchase && '• Verified Buyer'}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Write a review */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!revName.trim() || !revComment.trim()) return;
              addReview({
                productId: phone.id,
                reviewerName: revName.trim(),
                rating: revRating,
                title: revTitle.trim() || 'Great Smartphone',
                comment: revComment.trim(),
                isVerifiedPurchase: Boolean(currentUser),
              });
              setRevTitle('');
              setRevComment('');
            }}
            className="lg:col-span-5 bg-slate-50 rounded-2xl p-5 border border-slate-200/70 space-y-3"
          >
            <h3 className="font-bold text-sm text-slate-900">Write a Review</h3>
            <input
              type="text"
              required
              value={revName}
              onChange={(e) => setRevName(e.target.value)}
              placeholder="Your Name"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
            />
            <select
              value={revRating}
              onChange={(e) => setRevRating(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Stars</option>
              ))}
            </select>
            <input
              type="text"
              value={revTitle}
              onChange={(e) => setRevTitle(e.target.value)}
              placeholder="Review Headline"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
            />
            <textarea
              rows={3}
              required
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Share your experience with battery, camera, display..."
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              Submit Review
            </button>
          </form>
        </div>
      </div>

      {/* Similar Smartphones */}
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 mb-5">Similar Smartphones</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {relatedPhones.map((rp) => (
            <ProductCard key={rp.id} phone={rp} />
          ))}
        </div>
      </div>
    </div>
  );
};
