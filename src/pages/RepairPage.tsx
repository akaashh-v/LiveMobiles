import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  MessageCircle,
  Search,
  Wrench,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { REPAIR_STATUS_FLOW, type RepairBooking } from '../types';
import { buildWhatsAppUrl, formatDateIN, formatINR } from '../utils/format';

export const RepairPage: React.FC = () => {
  const {
    brands,
    repairServices,
    createRepairBooking,
    findRepairBooking,
    currentUser,
    storeSettings,
  } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') === 'track' ? 'track' : 'book';
  const initialService = searchParams.get('service') || repairServices[0]?.name || 'Display Replacement';

  const [activeTab, setActiveTab] = useState<'book' | 'track'>(initialTab);

  // Booking form state
  const [customerName, setCustomerName] = useState(currentUser?.fullName || '');
  const [mobileNumber, setMobileNumber] = useState(currentUser?.phone || '');
  const [brandName, setBrandName] = useState('Apple');
  const [deviceModel, setDeviceModel] = useState('');
  const [problemCategory, setProblemCategory] = useState(initialService);
  const [problemDescription, setProblemDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<RepairBooking | null>(null);

  // Tracking state
  const [trackCode, setTrackCode] = useState('');
  const [trackMobile, setTrackMobile] = useState('');
  const [trackedResult, setTrackedResult] = useState<RepairBooking | null | undefined>(undefined);

  useEffect(() => {
    if (searchParams.get('tab') === 'track') setActiveTab('track');
    const srv = searchParams.get('service');
    if (srv) setProblemCategory(srv);
  }, [searchParams]);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const digits = mobileNumber.replace(/\D/g, '');
    if (digits.length < 10) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!deviceModel.trim()) {
      setFormError('Please enter your smartphone model.');
      return;
    }

    const booking = createRepairBooking({
      customerName: customerName.trim(),
      mobileNumber: digits.slice(-10),
      brandName,
      deviceModel: deviceModel.trim(),
      problemCategory,
      problemDescription: problemDescription.trim(),
      preferredDate,
      additionalNotes: additionalNotes.trim() || undefined,
    });

    setConfirmedBooking(booking);
    setDeviceModel('');
    setProblemDescription('');
    setAdditionalNotes('');
  };

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = findRepairBooking(trackCode, trackMobile);
    setTrackedResult(res ?? null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-7 sm:p-10 text-white shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <Wrench className="w-3.5 h-3.5" />
            Certified Multi-Brand Repair Center
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
            Smartphone Repair & Service Hub
          </h1>
          <p className="text-slate-300 text-sm sm:text-base">
            Book an express repair for any smartphone brand. Exact repair cost is confirmed by our
            technician after physical inspection—never fixed blindly.
          </p>
        </div>

        <div className="flex bg-white/10 p-1.5 rounded-2xl border border-white/15 shrink-0">
          <button
            onClick={() => {
              setActiveTab('book');
              setSearchParams({});
            }}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
              activeTab === 'book' ? 'bg-white text-slate-900' : 'text-white hover:bg-white/10'
            }`}
          >
            Book a Repair
          </button>
          <button
            onClick={() => {
              setActiveTab('track');
              setSearchParams({ tab: 'track' });
            }}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
              activeTab === 'track' ? 'bg-white text-slate-900' : 'text-white hover:bg-white/10'
            }`}
          >
            Track Repair Status
          </button>
        </div>
      </div>

      {activeTab === 'book' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
            {confirmedBooking ? (
              <div className="text-center space-y-4 py-6">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Repair Booking Confirmed!
                </h2>
                <p className="text-sm text-slate-600">
                  Your unique Repair Booking ID is{' '}
                  <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                    {confirmedBooking.bookingCode}
                  </span>
                </p>
                <div className="bg-slate-50 rounded-2xl p-4 text-left text-sm space-y-1.5 border border-slate-200 max-w-md mx-auto">
                  <div><span className="text-slate-500">Device:</span> <strong>{confirmedBooking.brandName} {confirmedBooking.deviceModel}</strong></div>
                  <div><span className="text-slate-500">Issue:</span> <strong>{confirmedBooking.problemCategory}</strong></div>
                  <div><span className="text-slate-500">Preferred Date:</span> <strong>{confirmedBooking.preferredDate}</strong></div>
                  <div><span className="text-slate-500">Status:</span> <strong className="text-emerald-700">{confirmedBooking.status}</strong></div>
                </div>

                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <a
                    href={buildWhatsAppUrl(
                      storeSettings.whatsappNumber,
                      `Hi ${storeSettings.storeName}, I booked a repair (${confirmedBooking.bookingCode}) for my ${confirmedBooking.brandName} ${confirmedBooking.deviceModel} (${confirmedBooking.problemCategory}).`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send Enquiry on WhatsApp
                  </a>
                  <button
                    onClick={() => {
                      setTrackCode(confirmedBooking.bookingCode);
                      setTrackMobile(confirmedBooking.mobileNumber);
                      setTrackedResult(confirmedBooking);
                      setActiveTab('track');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 cursor-pointer"
                  >
                    Track This Repair
                  </button>
                  <button
                    onClick={() => setConfirmedBooking(null)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Book Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Schedule Your Smartphone Repair
                </h2>
                <p className="text-xs text-slate-500">
                  Fill in your device details below. Our technician will inspect the device and share
                  an estimated quote before proceeding.
                </p>

                {formError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Rahul Verma"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Mobile Number (10 digits) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Smartphone Brand *
                    </label>
                    <select
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:border-indigo-500"
                    >
                      {brands
                        .filter((b) => b.categoryScope !== 'accessories')
                        .map((b) => (
                          <option key={b.id} value={b.name}>
                            {b.name}
                          </option>
                        ))}
                      <option value="Other">Other Brand</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Smartphone Model *
                    </label>
                    <input
                      type="text"
                      required
                      value={deviceModel}
                      onChange={(e) => setDeviceModel(e.target.value)}
                      placeholder="e.g. iPhone 14 Pro / Redmi Note 12"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Problem Category *
                    </label>
                    <select
                      value={problemCategory}
                      onChange={(e) => setProblemCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:border-indigo-500"
                    >
                      {repairServices.map((srv) => (
                        <option key={srv.id} value={srv.name}>
                          {srv.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Preferred Service Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Detailed Problem Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={problemDescription}
                    onChange={(e) => setProblemDescription(e.target.value)}
                    placeholder="Describe the issue (e.g. screen flickering, battery draining fast, water spill)..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Additional Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder="e.g. Need urgent same-day inspection"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm transition-colors cursor-pointer"
                >
                  Confirm Repair Booking
                </button>
              </form>
            )}
          </div>

          {/* All 15 Repair Services Directory */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm">
              <h3 className="font-display text-lg font-bold text-slate-900 mb-1">
                Supported Repair Services ({repairServices.length})
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                All prices are determined after physical inspection by our technician.
              </p>

              <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                {repairServices.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => setProblemCategory(srv.name)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      problemCategory === srv.name
                        ? 'border-indigo-600 bg-indigo-50/60'
                        : 'border-slate-200/80 hover:border-indigo-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-slate-900">{srv.name}</span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        <Clock className="w-3 h-3" />
                        {srv.estimatedTurnaround}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{srv.description}</p>
                    <p className="text-[11px] text-indigo-600 font-medium mt-1">{srv.priceNote}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* TRACK REPAIR STATUS */
        <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 flex items-center gap-2">
              <ClipboardCheck className="w-6 h-6 text-indigo-600" />
              Track Your Repair Status
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your Repair Booking ID and registered 10-digit mobile number.
            </p>
          </div>

          <form onSubmit={handleTrackSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="Booking ID (e.g. REP-2026-1042)"
              className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
            />
            <input
              type="tel"
              required
              value={trackMobile}
              onChange={(e) => setTrackMobile(e.target.value)}
              placeholder="Mobile Number (e.g. 9876501234)"
              className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm cursor-pointer"
            >
              <Search className="w-4 h-4" />
              Check Status
            </button>
          </form>

          <div className="text-xs text-slate-500">
            Sample booking to test:{' '}
            <button
              type="button"
              onClick={() => {
                setTrackCode('REP-2026-1042');
                setTrackMobile('9876501234');
                setTrackedResult(findRepairBooking('REP-2026-1042', '9876501234') ?? null);
              }}
              className="text-indigo-600 font-semibold hover:underline cursor-pointer"
            >
              REP-2026-1042 / 9876501234
            </button>
          </div>

          {trackedResult === null && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              No repair booking found matching that Booking ID and mobile number.
            </div>
          )}

          {trackedResult && (
            <div className="border-t border-slate-200 pt-6 space-y-5 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <div className="text-xs text-slate-500">Booking ID: {trackedResult.bookingCode}</div>
                  <div className="font-bold text-lg text-slate-900">
                    {trackedResult.brandName} {trackedResult.deviceModel}
                  </div>
                  <div className="text-xs text-slate-600">{trackedResult.problemCategory}</div>
                </div>
                <span className="px-4 py-1.5 rounded-full bg-indigo-600 text-white text-xs font-bold">
                  {trackedResult.status}
                </span>
              </div>

              {(trackedResult.inspectionNotes ||
                trackedResult.estimatedCost !== undefined ||
                trackedResult.finalCost !== undefined) && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  {trackedResult.inspectionNotes && (
                    <div className="sm:col-span-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                      <strong>Technician Notes:</strong> {trackedResult.inspectionNotes}
                    </div>
                  )}
                  {trackedResult.estimatedCost !== undefined && (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500">Estimated Cost</div>
                      <div className="font-bold text-slate-900">
                        {formatINR(trackedResult.estimatedCost)}
                      </div>
                    </div>
                  )}
                  {trackedResult.finalCost !== undefined && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                      <div className="text-xs text-emerald-700">Final Cost</div>
                      <div className="font-bold text-emerald-900">
                        {formatINR(trackedResult.finalCost)}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Status Timeline */}
              <div>
                <h4 className="font-bold text-sm text-slate-900 mb-3">Repair Progress</h4>
                <div className="flex flex-wrap gap-2 mb-4">
                  {REPAIR_STATUS_FLOW.filter((s) => s !== 'Cancelled').map((st) => {
                    const reached = trackedResult.history.some((h) => h.status === st);
                    return (
                      <span
                        key={st}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                          trackedResult.status === st
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : reached
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-50 text-slate-400 border-slate-200'
                        }`}
                      >
                        {st}
                      </span>
                    );
                  })}
                </div>

                <div className="space-y-2.5">
                  {trackedResult.history.map((h, i) => (
                    <div key={i} className="flex items-start gap-3 text-xs">
                      <span className="w-2 h-2 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                      <div>
                        <span className="font-bold text-slate-900">{h.status}</span>
                        <span className="text-slate-400 ml-2">{formatDateIN(h.timestamp)}</span>
                        <p className="text-slate-600">{h.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
