export type RepairStatus =
  | 'Booking Received'
  | 'Device Received'
  | 'Under Inspection'
  | 'Waiting for Parts'
  | 'Repair in Progress'
  | 'Repair Completed'
  | 'Ready for Pickup'
  | 'Delivered'
  | 'Cancelled';

export const REPAIR_STATUS_FLOW: RepairStatus[] = [
  'Booking Received',
  'Device Received',
  'Under Inspection',
  'Waiting for Parts',
  'Repair in Progress',
  'Repair Completed',
  'Ready for Pickup',
  'Delivered',
  'Cancelled',
];

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logoUrl: string;
  categoryScope: 'smartphones' | 'accessories' | 'both';
  isActive: boolean;
  sortOrder: number;
}

export interface ProductImage {
  id: string;
  url: string;
  colorName?: string;
  alt: string;
  isPrimary?: boolean;
}

export interface ProductVariant {
  id: string;
  sku: string;
  ramGb: number;
  storageGb: number;
  colorName: string;
  colorHex: string;
  price: number;
  originalPrice: number;
  stockQty: number;
  isAvailable: boolean;
}

export interface Review {
  id: string;
  productId: string;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface Smartphone {
  id: string;
  brandId: string;
  brandName: string;
  name: string;
  slug: string;
  description: string;
  keyFeatures: string[];
  images: ProductImage[];
  variants: ProductVariant[];
  displaySpec: string;
  screenSizeInches: number;
  processor: string;
  rearCamera: string;
  frontCamera: string;
  batteryMah: number;
  chargingSpeed: string;
  os: string;
  networkSupport: '5G' | '4G' | '5G / 4G';
  warrantyInfo: string;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isBestseller: boolean;
  isActive: boolean;
  stockVerified: boolean;
  createdAt: string;
}

export interface Accessory {
  id: string;
  brandId?: string;
  brandName: string;
  categoryName: string;
  name: string;
  slug: string;
  description: string;
  specifications: Record<string, string>;
  compatibility: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  stockQty: number;
  images: string[];
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface CartItem {
  cartKey: string;
  itemType: 'smartphone' | 'accessory';
  itemId: string;
  variantId?: string;
  name: string;
  brandName: string;
  variantLabel?: string;
  imageUrl: string;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  maxStock: number;
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export interface OrderItem {
  itemType: 'smartphone' | 'accessory';
  productId: string;
  variantId?: string;
  name: string;
  variantLabel?: string;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: {
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
  };
  pincode: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  totalAmount: number;
  paymentMethod: 'cod' | 'upi' | 'online';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: OrderStatus;
  createdAt: string;
}

export interface RepairService {
  id: string;
  name: string;
  slug: string;
  description: string;
  estimatedTurnaround: string;
  priceNote: string;
  isActive: boolean;
}

export interface RepairStatusEntry {
  status: RepairStatus;
  note: string;
  timestamp: string;
}

export interface RepairBooking {
  id: string;
  bookingCode: string;
  userId?: string;
  customerName: string;
  mobileNumber: string;
  brandName: string;
  deviceModel: string;
  problemCategory: string;
  problemDescription: string;
  preferredDate: string;
  additionalNotes?: string;
  status: RepairStatus;
  inspectionNotes?: string;
  estimatedCost?: number;
  finalCost?: number;
  history: RepairStatusEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  isActive: boolean;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  ctaText: string;
  ctaLink: string;
  imageUrl: string;
  bgGradient: string;
  isActive: boolean;
  sortOrder: number;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  addresses: Address[];
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  whatsappNumber: string;
  phone: string;
  email: string;
  address: string;
  businessHours: string;
  upiId: string;
}
