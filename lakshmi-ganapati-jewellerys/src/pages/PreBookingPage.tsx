import React, { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BookingRecord } from '../types';
import { formatINR } from '../utils/pricing';
import {
  buildWhatsAppEnquiryUrl,
  isValidCustomerMobile,
  isValidEmailOptional,
  sanitizePhoneDigits,
} from '../utils/validators';

export const PreBookingPage: React.FC = () => {
  const {
    products,
    selectedProductId,
    user,
    customerProfile,
    settings,
    getProductEstimatedPrice,
    submitPreBooking,
    navigate,
  } = useApp();

  const initialProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0],
    [products, selectedProductId],
  );

  const [productId, setProductId] = useState(initialProduct?.id || '');
  const [requiredWeight, setRequiredWeight] = useState(
    initialProduct ? String(initialProduct.weightGrams) : '10',
  );
  const [customerName, setCustomerName] = useState(
    customerProfile?.name || user?.displayName || '',
  );
  const [mobile, setMobile] = useState(customerProfile?.phone || '');
  const [email, setEmail] = useState(customerProfile?.email || user?.email || '');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === productId) || products[0],
    [products, productId],
  );

  useEffect(() => {
    if (selectedProductId) {
      const found = products.find((p) => p.id === selectedProductId);
      if (found) {
        setProductId(found.id);
        setRequiredWeight(String(found.weightGrams));
      }
    }
  }, [selectedProductId, products]);

  useEffect(() => {
    if (customerProfile) {
      setCustomerName((prev) => prev || customerProfile.name);
      setMobile((prev) => prev || customerProfile.phone);
      setEmail((prev) => prev || customerProfile.email);
    } else if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [customerProfile, user]);

  const handleProductChange = (nextId: string) => {
    setProductId(nextId);
    const found = products.find((p) => p.id === nextId);
    if (found) setRequiredWeight(String(found.weightGrams));
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || confirmedBooking) return;
    setErrorMsg('');

    if (!selectedProduct) {
      setErrorMsg('Please select a jewellery item.');
      return;
    }
    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!isValidCustomerMobile(mobile)) {
      setErrorMsg('Please enter a valid 10 to 15 digit mobile number.');
      return;
    }
    if (!isValidEmailOptional(email)) {
      setErrorMsg('Please enter a valid email address or leave it empty.');
      return;
    }
    const weightNum = Number(requiredWeight);
    if (!Number.isFinite(weightNum) || weightNum <= 0 || weightNum > 100000) {
      setErrorMsg('Please enter a valid required weight in grams.');
      return;
    }
    if (!preferredDate) {
      setErrorMsg('Please choose a preferred collection date.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitPreBooking({
        product: selectedProduct,
        requiredWeightGrams: weightNum,
        customerName,
        mobile,
        email,
        preferredDate,
        message,
      });
      setConfirmedBooking(created);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to submit pre-booking. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const estimatedPrice = selectedProduct ? getProductEstimatedPrice(selectedProduct) : null;
  const phoneDigits = sanitizePhoneDigits(settings.phone);

  if (confirmedBooking) {
    const whatsappConfirmUrl = buildWhatsAppEnquiryUrl({
      whatsappNumber: settings.whatsappNumber,
      productName: confirmedBooking.productName,
      productCode: confirmedBooking.productCode,
      weightGrams: confirmedBooking.requiredWeightGrams,
      customerMessage: `Booking Reference: ${confirmedBooking.bookingCode}. Preferred collection date: ${confirmedBooking.preferredDate}.`,
    });

    return (
      <div className="bg-cream min-h-screen py-14 px-4">
        <div className="max-w-2xl mx-auto bg-white border border-antique-gold/35 rounded-2xl p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-xs uppercase tracking-[0.2em] text-royal-maroon font-semibold">
            Pre-Booking Request Submitted
          </p>
          <h1 className="font-serif text-3xl font-semibold text-deep-burgundy mt-1">
            Thank You, {confirmedBooking.customerName}
          </h1>
          <p className="text-sm text-dark-text/75 mt-2">
            Your pre-booking is saved with status <strong className="text-royal-maroon">Pending</strong>. Our shop owner will review availability and confirm your reservation manually.
          </p>

          <div className="mt-6 bg-cream border border-antique-gold/30 rounded-xl p-5 text-left space-y-2 text-sm tabular-nums">
            <div className="flex justify-between">
              <span className="text-dark-text/65">Booking Reference ID</span>
              <span className="font-mono font-bold text-royal-maroon">
                {confirmedBooking.bookingCode}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-text/65">Status</span>
              <span className="font-semibold text-amber-800">{confirmedBooking.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-text/65">Selected Item</span>
              <span className="font-medium text-deep-burgundy">
                {confirmedBooking.productName} ({confirmedBooking.productCode})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-text/65">Required Weight</span>
              <span>{confirmedBooking.requiredWeightGrams} g</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-text/65">Preferred Collection Date</span>
              <span>{confirmedBooking.preferredDate}</span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {whatsappConfirmUrl && (
              <a
                href={whatsappConfirmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-royal-maroon text-champagne-gold text-sm font-semibold rounded-lg hover:bg-deep-burgundy inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Share Reference on WhatsApp</span>
              </a>
            )}
            {phoneDigits && (
              <a
                href={`tel:${phoneDigits}`}
                className="px-5 py-2.5 border border-royal-maroon/35 text-royal-maroon text-sm font-semibold rounded-lg hover:bg-warm-ivory inline-flex items-center gap-2"
              >
                <Phone className="w-4 h-4" />
                <span>Call Shop Owner</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => navigate('account')}
              className="px-5 py-2.5 border border-antique-gold/40 text-deep-burgundy text-sm font-medium rounded-lg hover:bg-warm-ivory cursor-pointer"
            >
              Track Booking Status
            </button>
          </div>

          <button
            type="button"
            onClick={() => setConfirmedBooking(null)}
            className="mt-6 text-xs text-royal-maroon underline underline-offset-4 cursor-pointer"
          >
            Submit another pre-booking
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cream min-h-screen py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-royal-maroon font-semibold">
            Manual Owner Confirmation
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-deep-burgundy mt-1">
            Gold &amp; Silver Jewellery Pre-Booking
          </h1>
          <p className="text-sm text-dark-text/75 mt-2 max-w-2xl">
            Reserve an existing design or request a custom weight for an upcoming wedding or auspicious occasion. All pre-bookings start as Pending until confirmed by our shop owner.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white border border-antique-gold/25 rounded-2xl p-6 sm:p-8 space-y-4"
          >
            {errorMsg && (
              <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pb-name" className="block text-xs font-semibold text-dark-text mb-1">
                  Full Name *
                </label>
                <input
                  id="pb-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
                />
              </div>
              <div>
                <label htmlFor="pb-mobile" className="block text-xs font-semibold text-dark-text mb-1">
                  Mobile Number *
                </label>
                <input
                  id="pb-mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pb-email" className="block text-xs font-semibold text-dark-text mb-1">
                Email Address (Optional)
              </label>
              <input
                id="pb-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
              />
            </div>

            <div>
              <label htmlFor="pb-product" className="block text-xs font-semibold text-dark-text mb-1">
                Selected Jewellery Product *
              </label>
              <select
                id="pb-product"
                value={selectedProduct?.id || ''}
                onChange={(e) => handleProductChange(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg bg-white focus:outline-none focus:border-royal-maroon"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.productCode} · {p.purity} · {p.weightGrams} g)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-dark-text mb-1">
                  Product ID
                </label>
                <input
                  type="text"
                  readOnly
                  value={selectedProduct?.productCode || ''}
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-cream/70 border border-antique-gold/25 rounded-lg text-dark-text/80"
                />
              </div>
              <div>
                <label htmlFor="pb-weight" className="block text-xs font-semibold text-dark-text mb-1">
                  Required Weight (g) *
                </label>
                <input
                  id="pb-weight"
                  type="number"
                  min="0.1"
                  step="0.1"
                  required
                  value={requiredWeight}
                  onChange={(e) => setRequiredWeight(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg tabular-nums focus:outline-none focus:border-royal-maroon"
                />
              </div>
              <div>
                <label htmlFor="pb-date" className="block text-xs font-semibold text-dark-text mb-1">
                  Collection Date *
                </label>
                <input
                  id="pb-date"
                  type="date"
                  min={todayStr}
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pb-message" className="block text-xs font-semibold text-dark-text mb-1">
                Booking Message / Customization Notes
              </label>
              <textarea
                id="pb-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share bangle size, chain length, engraving, or collection timing notes..."
                className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 bg-royal-maroon text-champagne-gold text-sm font-semibold rounded-lg hover:bg-deep-burgundy disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{submitting ? 'Submitting Request...' : 'Submit Pre-Booking Request'}</span>
            </button>
          </form>

          {/* RIGHT: SUMMARY CARD */}
          {selectedProduct && (
            <aside className="lg:col-span-5 bg-white border border-antique-gold/25 rounded-2xl p-6 space-y-4">
              <img
                src={selectedProduct.images[0]}
                alt={selectedProduct.name}
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover rounded-xl bg-warm-ivory"
              />
              <div>
                <p className="text-xs font-mono text-dark-text/60">{selectedProduct.productCode}</p>
                <h2 className="font-serif text-2xl font-semibold text-deep-burgundy">
                  {selectedProduct.name}
                </h2>
                <p className="text-xs text-dark-text/75 mt-1 tabular-nums">
                  {selectedProduct.purity} · Catalogue Weight: {selectedProduct.weightGrams} g · {selectedProduct.availability}
                </p>
              </div>
              <div className="pt-3 border-t border-antique-gold/20 flex justify-between items-baseline">
                <span className="text-xs text-dark-text/70">Estimated Reference Price</span>
                <span className="font-serif text-2xl font-bold text-royal-maroon tabular-nums">
                  {estimatedPrice !== null ? formatINR(estimatedPrice) : 'Awaiting Shop Rate'}
                </span>
              </div>
              <p className="text-[11px] text-dark-text/65 leading-relaxed">
                Displayed prices are estimates. Final prices are subject to weight verification, purity, making charges and confirmation by the shop.
              </p>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
};
