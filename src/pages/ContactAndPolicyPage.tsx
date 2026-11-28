import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/format';

export const ContactPage: React.FC = () => {
  const { storeSettings } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = buildWhatsAppUrl(
      storeSettings.whatsappNumber,
      `Contact Enquiry from ${name} (${phone}): ${message}`
    );
    window.open(url, '_blank', 'noreferrer');
    setSent(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 space-y-5">
        <h1 className="font-display text-3xl font-bold text-slate-900">Contact Us</h1>
        <p className="text-sm text-slate-600">
          Visit our retail showroom & repair lab or reach us instantly on WhatsApp or phone.
        </p>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-slate-900">Store Address</div>
              <div className="text-slate-600">{storeSettings.address}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-indigo-600 shrink-0" />
            <div>
              <div className="font-bold text-slate-900">Phone</div>
              <div className="text-slate-600">{storeSettings.phone}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-indigo-600 shrink-0" />
            <div>
              <div className="font-bold text-slate-900">Email</div>
              <div className="text-slate-600">{storeSettings.email}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-indigo-600 shrink-0" />
            <div>
              <div className="font-bold text-slate-900">Business Hours</div>
              <div className="text-slate-600">{storeSettings.businessHours}</div>
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4"
      >
        <h2 className="font-display text-xl font-bold text-slate-900">Send a Direct Enquiry</h2>
        {sent && (
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-medium">
            WhatsApp enquiry opened! Our team will respond shortly.
          </div>
        )}
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your Name"
          className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
        />
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Your Mobile Number"
          className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
        />
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask about smartphone stock, exchange offer, accessory or repair..."
          className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" />
          Send via WhatsApp
        </button>
      </form>
    </div>
  );
};

export const PolicyPage: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const { storeSettings } = useStore();

  const titles: Record<string, string> = {
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
    refund: 'Return & Refund Policy',
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
        <h1 className="font-display text-3xl font-bold text-slate-900">
          {titles[type || 'privacy'] || 'Store Policy'}
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          {storeSettings.storeName} is committed to transparent retail and repair practices across
          India. All smartphone purchases include a valid GST invoice and official manufacturer
          warranty. Sealed-box returns are accepted within 7 days for manufacturing defects subject to
          brand service center DOA verification.
        </p>
        <p className="text-sm text-slate-600 leading-relaxed">
          For smartphone repairs, final repair charges are communicated only after physical
          inspection and customer approval. Customer contact details are used solely for order
          fulfillment, repair status updates, and warranty records.
        </p>
      </div>
    </div>
  );
};
