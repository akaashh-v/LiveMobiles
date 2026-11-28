import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/format';

export const WhatsAppFloat: React.FC = () => {
  const { storeSettings } = useStore();
  const [open, setOpen] = useState(false);

  const quickTopics = [
    {
      label: 'Check Smartphone Availability & Price',
      msg: `Hi ${storeSettings.storeName}, I want to check availability and best price for a smartphone.`,
    },
    {
      label: 'Mobile Accessories Enquiry',
      msg: `Hi ${storeSettings.storeName}, I need help choosing genuine mobile accessories.`,
    },
    {
      label: 'Smartphone Repair Estimate / Booking',
      msg: `Hi ${storeSettings.storeName}, I need a smartphone repair inspection and estimate.`,
    },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-fade-in">
          <div className="bg-emerald-600 text-white px-4 py-3 flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm">{storeSettings.storeName}</div>
              <div className="text-[11px] text-emerald-100">Typically replies in minutes</div>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 hover:bg-emerald-700 rounded-lg">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3 space-y-2 bg-slate-50">
            <p className="text-xs text-slate-600 px-1">Select a topic to chat on WhatsApp:</p>
            {quickTopics.map((t) => (
              <a
                key={t.label}
                href={buildWhatsAppUrl(storeSettings.whatsappNumber, t.msg)}
                target="_blank"
                rel="noreferrer"
                className="block p-2.5 bg-white hover:bg-emerald-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 transition-colors"
              >
                {t.label} →
              </a>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="WhatsApp Support"
        className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/30 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
      >
        <MessageCircle className="w-7 h-7" />
      </button>
    </div>
  );
};
