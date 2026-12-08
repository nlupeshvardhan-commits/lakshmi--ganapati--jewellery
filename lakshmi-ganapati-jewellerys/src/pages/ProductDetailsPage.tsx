import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Gem,
  MessageCircle,
  Phone,
  ShoppingBag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateJewelleryPrice,
  formatINR,
  formatWeight,
  getRatePerGramForPurity,
} from '../utils/pricing';
import {
  buildWhatsAppEnquiryUrl,
  isValidCustomerMobile,
  isValidEmailOptional,
  sanitizePhoneDigits,
} from '../utils/validators';

export const ProductDetailsPage: React.FC = () => {
  const {
    products,
    selectedProductId,
    navigate,
    rates,
    settings,
    addToEnquiryList,
    isInEnquiryList,
    submitEnquiry,
    user,
  } = useApp();

  const product = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0] || null,
    [products, selectedProductId],
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [imgError, setImgError] = useState(false);

  // Direct purchase enquiry inline panel
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [name, setName] = useState(user?.displayName || '');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="font-serif text-2xl text-deep-burgundy">Product not found</p>
        <button
          type="button"
          onClick={() => navigate('collections')}
          className="mt-4 px-5 py-2.5 bg-royal-maroon text-champagne-gold text-sm rounded-lg cursor-pointer"
        >
          Back to Collections
        </button>
      </div>
    );
  }

  const ratePerGram = getRatePerGramForPurity(rates, product.metalType, product.purity);
  const breakdown =
    ratePerGram !== null
      ? calculateJewelleryPrice({
          weight: product.weightGrams,
          unit: 'g',
          ratePerGram,
          makingChargesPerGram: product.makingChargesPerGram,
          taxPercent: settings.gstPercent,
        })
      : null;

  const whatsappUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: product.name,
    productCode: product.productCode,
    weightGrams: product.weightGrams,
    customerMessage: message || 'Please confirm availability and final price for this item.',
  });
  const phoneDigits = sanitizePhoneDigits(settings.phone);

  const handleDirectEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!isValidCustomerMobile(mobile)) {
      setErrorMsg('Please enter a valid 10 to 15 digit mobile number.');
      return;
    }
    if (!isValidEmailOptional(email)) {
      setErrorMsg('Please enter a valid email address or leave it blank.');
      return;
    }
    setSubmitting(true);
    try {
      await submitEnquiry({
        type: 'purchase_enquiry',
        product,
        name,
        mobile,
        email,
        subject: `Purchase Enquiry: ${product.name} (${product.productCode})`,
        message:
          message.trim() ||
          `Interested in purchasing ${product.name} (${product.productCode}, ${product.weightGrams} g).`,
      });
      setSubmittedSuccess(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not send enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cream min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={() => navigate(product.metalType === 'gold' ? 'gold' : 'silver')}
          className="inline-flex items-center gap-2 text-sm text-royal-maroon hover:text-deep-burgundy mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {product.metalType === 'gold' ? 'Gold' : 'Silver'} Collection</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT: GALLERY */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-white border border-antique-gold/25">
              {!imgError && product.images[activeImageIdx] ? (
                <img
                  src={product.images[activeImageIdx]}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-warm-ivory text-royal-maroon">
                  <Gem className="w-12 h-12 mb-2 opacity-60" />
                  <span className="font-serif text-lg">{product.name}</span>
                </div>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => {
                      setImgError(false);
                      setActiveImageIdx(idx);
                    }}
                    className={`w-24 aspect-[4/3] rounded-lg overflow-hidden border-2 transition-colors cursor-pointer shrink-0 ${
                      activeImageIdx === idx
                        ? 'border-royal-maroon'
                        : 'border-antique-gold/25 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: CONTIGUOUS PURCHASE & PRE-BOOK MODULE */}
          <div className="lg:col-span-6 bg-white border border-antique-gold/25 rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-dark-text/65 mb-2">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{product.productCode}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    product.availability === 'Available'
                      ? 'text-emerald-800 font-semibold'
                      : product.availability === 'Reserved'
                        ? 'text-amber-800 font-semibold'
                        : 'text-rose-800 font-semibold'
                  }
                >
                  {product.availability}
                </span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-deep-burgundy">
                {product.name}
              </h1>
              <p className="mt-3 text-sm text-dark-text/80 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* SPECIFICATIONS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-antique-gold/20 text-sm">
              <div>
                <p className="text-xs text-dark-text/60">Metal</p>
                <p className="font-medium text-deep-burgundy capitalize">{product.metalType}</p>
              </div>
              <div>
                <p className="text-xs text-dark-text/60">Purity</p>
                <p className="font-medium text-deep-burgundy">{product.purity}</p>
              </div>
              <div>
                <p className="text-xs text-dark-text/60">Weight</p>
                <p className="font-medium text-deep-burgundy tabular-nums">
                  {formatWeight(product.weightGrams)}
                </p>
              </div>
              <div>
                <p className="text-xs text-dark-text/60">Making / g</p>
                <p className="font-medium text-deep-burgundy tabular-nums">
                  {formatINR(product.makingChargesPerGram)}
                </p>
              </div>
            </div>

            {/* ESTIMATED PRICE BREAKDOWN */}
            <div className="bg-cream/80 border border-antique-gold/25 rounded-xl p-5">
              {breakdown ? (
                <div className="space-y-2 text-sm tabular-nums">
                  <div className="flex justify-between text-dark-text/80">
                    <span>
                      Metal Value ({product.weightGrams} g &times; {formatINR(breakdown.ratePerGram)}/g)
                    </span>
                    <span>{formatINR(breakdown.metalValue)}</span>
                  </div>
                  <div className="flex justify-between text-dark-text/80">
                    <span>
                      Making Charges ({product.weightGrams} g &times; {formatINR(product.makingChargesPerGram)}/g)
                    </span>
                    <span>{formatINR(breakdown.makingCharges)}</span>
                  </div>
                  <div className="flex justify-between text-dark-text/80">
                    <span>Applicable Tax (GST {breakdown.taxPercent}%)</span>
                    <span>{formatINR(breakdown.taxAmount)}</span>
                  </div>
                  <div className="pt-2.5 border-t border-antique-gold/30 flex justify-between items-baseline">
                    <span className="font-serif text-lg font-semibold text-deep-burgundy">
                      Estimated Total
                    </span>
                    <span className="font-serif text-2xl font-bold text-royal-maroon">
                      {formatINR(breakdown.estimatedTotal)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-deep-burgundy">
                  <p className="font-semibold">Awaiting Shop Rate Update</p>
                  <p className="text-xs text-dark-text/75 mt-1">
                    Estimated pricing will appear automatically once the shop administrator updates today&apos;s metal rates. You can still submit a direct purchase enquiry or pre-booking request.
                  </p>
                </div>
              )}
              <p className="mt-3 text-[11px] text-dark-text/65">
                Displayed prices are estimates. Final prices are subject to weight verification, purity, making charges and confirmation by the shop.
              </p>
            </div>

            {/* PRIMARY CTAS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowEnquiryForm((prev) => !prev)}
                className="py-3 px-5 bg-royal-maroon text-champagne-gold text-sm font-semibold rounded-lg hover:bg-deep-burgundy transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>BUY / ENQUIRE NOW</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('prebook', product.id)}
                className="py-3 px-5 bg-antique-gold text-deep-burgundy text-sm font-semibold rounded-lg hover:bg-champagne-gold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>PRE-BOOK THIS ITEM</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 border border-royal-maroon/35 text-royal-maroon text-xs font-semibold rounded-lg hover:bg-warm-ivory transition-colors inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Enquiry</span>
                </a>
              ) : (
                <span className="text-xs text-dark-text/55">
                  WhatsApp contact unavailable until shop number is configured.
                </span>
              )}

              {phoneDigits && (
                <a
                  href={`tel:${phoneDigits}`}
                  className="px-4 py-2.5 border border-antique-gold/40 text-deep-burgundy text-xs font-semibold rounded-lg hover:bg-warm-ivory transition-colors inline-flex items-center gap-2"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Shop</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => addToEnquiryList(product)}
                className="px-4 py-2.5 text-xs font-medium text-royal-maroon underline underline-offset-4 hover:text-deep-burgundy cursor-pointer"
              >
                {isInEnquiryList(product.id) ? 'Saved in Enquiry List' : 'Save to Enquiry List'}
              </button>
            </div>

            {/* DIRECT PURCHASE ENQUIRY FORM */}
            {showEnquiryForm && (
              <div className="pt-5 border-t border-antique-gold/25">
                {submittedSuccess ? (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-emerald-950 text-sm">
                        Purchase Enquiry Received
                      </p>
                      <p className="text-xs text-emerald-900/80 mt-1">
                        Thank you. Our shop owner has received your enquiry for {product.name} ({product.productCode}) and will contact you to confirm availability and final billing.
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleDirectEnquiry} className="space-y-3.5">
                    <h2 className="font-serif text-xl font-semibold text-deep-burgundy">
                      Direct Purchase Enquiry
                    </h2>
                    <p className="text-xs text-dark-text/70">
                      Purchases are confirmed directly by the shop owner. Payment is finalized after weight &amp; purity verification.
                    </p>
                    {errorMsg && (
                      <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                        {errorMsg}
                      </p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-dark-text mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-dark-text mb-1">
                          Mobile Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-dark-text mb-1">
                        Email Address (Optional)
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-dark-text mb-1">
                        Enquiry Message
                      </label>
                      <textarea
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share preferred size, delivery/pickup timing, or questions..."
                        className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2.5 bg-royal-maroon text-champagne-gold text-sm font-semibold rounded-lg hover:bg-deep-burgundy disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? 'Sending Enquiry...' : 'Submit Purchase Enquiry'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
