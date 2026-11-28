import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone, Smartphone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/format';

export const Footer: React.FC = () => {
  const { storeSettings } = useStore();
  const waUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    `Hi ${storeSettings.storeName}, I would like to enquire about smartphones/repair services.`
  );

  return (
    <footer className="bg-slate-950 text-slate-300 mt-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* About Us */}
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
              <Smartphone className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-lg text-white">
              {storeSettings.storeName}
            </span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Your trusted Indian destination for 100% genuine 5G smartphones, original mobile
            accessories, and certified chip-level smartphone repair services with transparent
            inspection pricing.
          </p>
          <div className="mt-4 flex items-center gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp Us
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
            Shop & Services
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/smartphones" className="hover:text-white transition-colors">All Smartphones</Link></li>
            <li><Link to="/accessories" className="hover:text-white transition-colors">Mobile Accessories</Link></li>
            <li><Link to="/repair" className="hover:text-white transition-colors">Book Smartphone Repair</Link></li>
            <li><Link to="/repair?tab=track" className="hover:text-white transition-colors">Track Repair Status</Link></li>
            <li><Link to="/compare" className="hover:text-white transition-colors">Compare Smartphones</Link></li>
            <li><Link to="/admin" className="hover:text-white transition-colors">Store Admin Portal</Link></li>
          </ul>
        </div>

        {/* Policies */}
        <div>
          <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
            Policies & Help
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/policy/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link to="/policy/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
            <li><Link to="/policy/refund" className="hover:text-white transition-colors">Return & Refund Policy</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            <li><Link to="/account" className="hover:text-white transition-colors">My Account & Orders</Link></li>
          </ul>
        </div>

        {/* Contact & Address */}
        <div>
          <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
            Store & Contact
          </h4>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <span>{storeSettings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>{storeSettings.phone}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>{storeSettings.email}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>{storeSettings.businessHours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80 py-5 px-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {storeSettings.storeName}. All rights reserved. Prices in INR (₹) inclusive of GST where applicable.
      </div>
    </footer>
  );
};
