# CellCraft Mobile Hub — Mobile Phone Store & Express Repair Platform

A full-stack, responsive Indian e-commerce & smartphone repair service web application built with **React, TypeScript, Tailwind CSS, Lucide Icons, and Supabase**.

## Features Implemented

- **Storefront & Homepage**: Hero carousel, dynamic Shop by Brand (20+ Indian mobile brands), Latest Smartphones, Featured Categories, Special Offers tabs, Repair Services Preview, and responsive Navigation + Footer.
- **Smartphone Catalogue & Comparison**: Filter by Brand, Price Range (INR ₹), RAM, Storage, 5G, OS, Battery, Screen Size, and Rating; sort by Popularity, Price, Latest, Rating, or Discount; side-by-side Smartphone Comparison (`/compare`).
- **Product Detail Page**: Flipkart-inspired 2-column layout with image gallery, click-to-zoom, color & RAM/Storage variant switching, dynamic INR pricing & discount, PIN code delivery check, Add to Cart, Buy Now, Wishlist, Customer Reviews, and WhatsApp enquiry.
- **Mobile Accessories Store**: 15+ categories (Chargers, USB-C Cables, Lightning Cables, Wireless Earbuds, Power Banks, Micro SD Cards, Cases, Tempered Glass, Smart Watches, etc.) with dedicated detail pages.
- **Smartphone Repair & Service Hub**: Supports all major brands and 15 repair service categories. Includes online repair booking (generates unique `REP-YYYY-XXXX` booking ID), transparent inspection-based pricing notice, WhatsApp integration, and live Repair Status Tracking (`Booking Received` → `Delivered`).
- **Shopping Cart, Checkout & Customer Account**: Persistent cart, coupon codes (`CELLCRAFT500`, `ACC15`), COD & UPI checkout (with Razorpay integration hook when `VITE_RAZORPAY_KEY_ID` is configured), customer sign-up/login, saved addresses, order history, wishlist, and repair history.
- **Admin Dashboard (`/admin`)**: Overview metrics, low-stock alerts, Smartphone & Accessory CRUD, Bulk CSV Import, Image Upload (Supabase Storage or local fallback), Brand Management, Repair Status & Cost Quote Management, Order Fulfillment, Coupons & Store Settings.

## Supabase & Environment Setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run `supabase/schema.sql` to create all 20 tables, indexes, and Row Level Security (RLS) policies.
3. In **Supabase Storage**, create a public bucket named `product-images`.
4. Copy `.env.example` to `.env` and fill in your credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   VITE_WHATSAPP_NUMBER=919876543210
   ```
5. Run locally:
   ```bash
   npm install
   npm run dev
   ```
6. Deploy to **Vercel**: Connect the repository, add the same environment variables in Vercel Project Settings, and deploy (`npm run build`).
