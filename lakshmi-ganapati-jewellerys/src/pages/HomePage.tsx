import React from 'react';
import {
  ArrowRight,
  CalendarCheck,
  Calculator,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { LakshmiGanapatiLogo } from '../components/LakshmiGanapatiLogo';
import { ProductCard } from '../components/ProductCard';
import { RatesBanner } from '../components/RatesBanner';
import { useApp } from '../context/AppContext';
import {
  buildWhatsAppEnquiryUrl,
  normalizeGoogleMapsUrls,
  sanitizePhoneDigits,
} from '../utils/validators';

export const HomePage: React.FC = () => {
  const { products, settings, navigate } = useApp();

  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);
  const bestSellers = products.filter((p) => p.bestSeller).slice(0, 3);
  const availableProducts = products.filter((p) => p.availability === 'Available').slice(0, 6);

  const maps = normalizeGoogleMapsUrls({
    googleMapsUrl: settings.googleMapsUrl,
    googleMapsEmbedUrl: settings.googleMapsEmbedUrl,
  });
  const whatsappUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber: settings.whatsappNumber,
    customerMessage: 'Namaste, I would like to know about your latest gold and silver jewellery.',
  });
  const phoneDigits = sanitizePhoneDigits(settings.phone);

  return (
    <div className="bg-cream">
      {/* HERO SECTION */}
      <section className="relative min-h-[540px] lg:min-h-[620px] flex items-center overflow-hidden bg-deep-burgundy">
        <img
          src="/src/assets/images/hero_temple_gold_1796721436288.jpg"
          alt="Traditional South Indian 22K gold temple bridal necklace on royal maroon velvet"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-deep-burgundy/95 via-royal-maroon/80 to-deep-burgundy/45"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 text-left">
            <div className="mb-6">
              <LakshmiGanapatiLogo variant="main" className="!items-start !text-left" />
            </div>

            <p className="text-xs uppercase tracking-[0.24em] text-champagne-gold font-semibold mb-2">
              Fine Gold &amp; Silver Jewellery
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.1] max-w-2xl">
              Celebrate Every Moment With Timeless Jewellery
            </h1>

            <p className="mt-4 text-base sm:text-lg text-champagne-gold/90 max-w-xl leading-relaxed">
              Discover our exclusive collection of Gold and Silver Jewellery.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('gold')}
                className="px-6 py-3 bg-antique-gold text-deep-burgundy text-sm font-semibold rounded-lg hover:bg-champagne-gold transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>Explore Gold Collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('silver')}
                className="px-6 py-3 bg-white/10 backdrop-blur-xs border border-champagne-gold/50 text-white text-sm font-semibold rounded-lg hover:bg-white/20 transition-colors whitespace-nowrap cursor-pointer"
              >
                Explore Silver Collection
              </button>
              <button
                type="button"
                onClick={() => navigate('prebook')}
                className="px-6 py-3 border border-antique-gold/60 text-champagne-gold text-sm font-semibold rounded-lg hover:bg-royal-maroon transition-colors whitespace-nowrap cursor-pointer"
              >
                Pre-Book Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* A. TODAY'S GOLD AND SILVER RATES */}
      <RatesBanner compact />

      {/* B. FEATURED COLLECTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-royal-maroon font-semibold">
              Curated Heritage
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-deep-burgundy mt-1">
              Featured Collections
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('collections')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-royal-maroon hover:text-deep-burgundy cursor-pointer"
          >
            <span>Browse All Collections</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="group relative rounded-2xl overflow-hidden bg-deep-burgundy min-h-[260px] flex items-end">
            <img
              src="/src/assets/images/gold_bangles_stack_1796721435594.jpg"
              alt="22K Traditional Gold Jewellery Collection"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-deep-burgundy/90 via-deep-burgundy/35 to-transparent" />
            <div className="relative z-10 p-6 sm:p-8 flex items-end justify-between w-full gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-champagne-gold">
                  24K · 22K · 18K Gold
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white mt-1">
                  Gold Jewellery &amp; Temple Sets
                </h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('gold')}
                className="px-4 py-2 bg-antique-gold text-deep-burgundy text-xs font-semibold rounded-lg hover:bg-champagne-gold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Gold
              </button>
            </div>
          </div>

          <div className="group relative rounded-2xl overflow-hidden bg-deep-burgundy min-h-[260px] flex items-end">
            <img
              src="/src/assets/images/silver_pooja_idols_1796721437188.jpg"
              alt="Pure Silver Idols, Anklets and Pooja Silverware"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-deep-burgundy/90 via-deep-burgundy/35 to-transparent" />
            <div className="relative z-10 p-6 sm:p-8 flex items-end justify-between w-full gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-champagne-gold">
                  999 Pure &amp; 925 Sterling
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white mt-1">
                  Silver Jewellery &amp; Pooja Ware
                </h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('silver')}
                className="px-4 py-2 bg-antique-gold text-deep-burgundy text-xs font-semibold rounded-lg hover:bg-champagne-gold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Silver
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* C. BEST-SELLING & AVAILABLE JEWELLERY */}
      <section className="bg-white border-y border-antique-gold/20 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-royal-maroon font-semibold">
                Customer Favourites
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-deep-burgundy mt-1">
                Best-Selling &amp; Ready Pieces
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('calculator')}
              className="inline-flex items-center gap-2 px-4 py-2 border border-royal-maroon/30 text-royal-maroon text-xs font-semibold rounded-lg hover:bg-warm-ivory transition-colors self-start cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>Estimate Price by Weight</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(bestSellers.length > 0 ? bestSellers : availableProducts.slice(0, 3)).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {availableProducts.length > 3 && (
            <div className="mt-12 pt-10 border-t border-antique-gold/20">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-royal-maroon font-semibold">
                    Fresh From Showroom
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-deep-burgundy mt-0.5">
                    Newly Added &amp; Available Jewellery
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('gold')}
                    className="text-xs font-semibold text-royal-maroon hover:underline whitespace-nowrap cursor-pointer"
                  >
                    View Gold Jewellery
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('silver')}
                    className="text-xs font-semibold text-royal-maroon hover:underline whitespace-nowrap cursor-pointer"
                  >
                    View Silver Jewellery
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products
                  .filter((p) => p.metalType === 'silver' || !p.featured)
                  .slice(0, 3)
                  .map((product) => (
                    <ProductCard key={`new-${product.id}`} product={product} />
                  ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* D. WHY CHOOSE US & HOW PRE-BOOKING WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white border border-antique-gold/25 rounded-2xl p-7 sm:p-9">
          <p className="text-xs uppercase tracking-[0.22em] text-royal-maroon font-semibold">
            Our Promise
          </p>
          <h2 className="font-serif text-3xl font-semibold text-deep-burgundy mt-1 mb-6">
            Why Choose Lakshmi Ganapati Jewellery?
          </h2>
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-warm-ivory flex items-center justify-center shrink-0 text-royal-maroon">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-deep-burgundy">
                  Transparent Weight &amp; Rate Pricing
                </h3>
                <p className="text-sm text-dark-text/75 mt-1 leading-relaxed">
                  Every piece displays exact weight in grams, purity, and shop-verified rate calculations with clear making charges.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-warm-ivory flex items-center justify-center shrink-0 text-royal-maroon">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-deep-burgundy">
                  Personal Showroom Verification
                </h3>
                <p className="text-sm text-dark-text/75 mt-1 leading-relaxed">
                  Purchases and pre-bookings are personally reviewed by our shop owner with physical weight verification at collection.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-warm-ivory flex items-center justify-center shrink-0 text-royal-maroon">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-deep-burgundy">
                  Dedicated Gold &amp; Silver Craftsmanship
                </h3>
                <p className="text-sm text-dark-text/75 mt-1 leading-relaxed">
                  From bridal temple necklaces and gold bangles to pure 999 silver pooja idols and gifting silverware.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-royal-maroon text-champagne-gold rounded-2xl p-7 sm:p-9 flex flex-col justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-antique-gold font-semibold">
              Simple 3-Step Reservation
            </p>
            <h2 className="font-serif text-3xl font-semibold text-white mt-1 mb-6">
              How Pre-Booking Works
            </h2>
            <ol className="space-y-5">
              <li className="flex items-start gap-4">
                <span className="font-mono text-sm font-semibold text-antique-gold pt-0.5">01.</span>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-white">
                    Select Design &amp; Required Weight
                  </h3>
                  <p className="text-sm text-champagne-gold/80 mt-0.5">
                    Choose a piece from our Gold or Silver catalogue and submit your preferred collection date.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="font-mono text-sm font-semibold text-antique-gold pt-0.5">02.</span>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-white">
                    Owner Review &amp; Manual Confirmation
                  </h3>
                  <p className="text-sm text-champagne-gold/80 mt-0.5">
                    Receive a unique <span className="font-mono">LGJ-</span> booking reference immediately. Our shop owner confirms availability before reserving.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="font-mono text-sm font-semibold text-antique-gold pt-0.5">03.</span>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-white">
                    Showroom Verification &amp; Collection
                  </h3>
                  <p className="text-sm text-champagne-gold/80 mt-0.5">
                    Track your status online and complete payment in person after verifying weight and purity.
                  </p>
                </div>
              </li>
            </ol>
          </div>

          <div className="mt-8 pt-6 border-t border-antique-gold/25 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('prebook')}
              className="px-5 py-2.5 bg-antique-gold text-deep-burgundy text-sm font-semibold rounded-lg hover:bg-champagne-gold transition-colors cursor-pointer"
            >
              Start Pre-Booking
            </button>
            <button
              type="button"
              onClick={() => navigate('account')}
              className="px-5 py-2.5 border border-champagne-gold/40 text-champagne-gold text-sm font-medium rounded-lg hover:bg-deep-burgundy transition-colors cursor-pointer"
            >
              Track Existing Booking
            </button>
          </div>
        </div>
      </section>

      {/* E. CUSTOMER TESTIMONIALS & VISIT OUR STORE */}
      <section className="bg-warm-ivory/60 border-t border-antique-gold/25 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs uppercase tracking-[0.22em] text-royal-maroon font-semibold">
              Patron Experiences
            </p>
            <h2 className="font-serif text-3xl font-semibold text-deep-burgundy">
              Trusted by Families for Auspicious Occasions
            </h2>
            <div className="space-y-4 pt-2">
              <blockquote className="bg-white border border-antique-gold/25 rounded-xl p-5">
                <p className="text-sm text-dark-text/85 leading-relaxed">
                  &ldquo;Before visiting for our daughter&apos;s wedding shopping, we checked the 22K rates and shortlisted three temple necklaces online. At the showroom every gram and making charge matched clearly.&rdquo;
                </p>
                <footer className="mt-3 text-xs text-royal-maroon font-medium">
                  Smt. Padmavathi Rao · 22K Gold Bridal Collection
                </footer>
              </blockquote>
              <blockquote className="bg-white border border-antique-gold/25 rounded-xl p-5">
                <p className="text-sm text-dark-text/85 leading-relaxed">
                  &ldquo;We pre-booked pure silver Lakshmi and Ganesha idols for Griha Pravesh. The owner confirmed our reference number quickly and prepared the set on time.&rdquo;
                </p>
                <footer className="mt-3 text-xs text-royal-maroon font-medium">
                  Sri Raghavendra Sharma · Silver Pooja Collection
                </footer>
              </blockquote>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-antique-gold/25 rounded-2xl p-7 flex flex-col justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-royal-maroon font-semibold">
                Visit Our Store
              </p>
              <h2 className="font-serif text-3xl font-semibold text-deep-burgundy mt-1 mb-4">
                {settings.shopName}
              </h2>
              <div className="space-y-3 text-sm text-dark-text/85">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-royal-maroon shrink-0 mt-1" />
                  <span>
                    {settings.address.trim()
                      ? settings.address
                      : 'Shop location will be updated soon.'}
                  </span>
                </div>
                {settings.openingHours.trim() && (
                  <p className="text-xs text-dark-text/70 pl-6">
                    Opening Hours: {settings.openingHours}
                  </p>
                )}
                {phoneDigits && (
                  <p className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-royal-maroon shrink-0" />
                    <a href={`tel:${phoneDigits}`} className="font-medium hover:text-royal-maroon tabular-nums">
                      {settings.phone}
                    </a>
                  </p>
                )}
              </div>

              {maps.embedUrl ? (
                <div className="mt-5 rounded-xl overflow-hidden border border-antique-gold/25 h-44">
                  <iframe
                    src={maps.embedUrl}
                    title="Lakshmi Ganapati Jewellery Location"
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              ) : settings.address.trim() || maps.directionsUrl ? (
                <div className="mt-5 rounded-xl bg-cream border border-antique-gold/20 p-5 text-sm text-dark-text/75">
                  Visit our showroom during opening hours for in-person weight verification and personal assistance, or contact us directly via WhatsApp or phone.
                </div>
              ) : (
                <div className="mt-5 rounded-xl bg-cream border border-antique-gold/20 p-5 text-sm text-dark-text/70">
                  Shop location will be updated soon.
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {maps.directionsUrl && (
                <a
                  href={maps.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 bg-royal-maroon text-champagne-gold text-xs font-semibold rounded-lg hover:bg-deep-burgundy transition-colors"
                >
                  Get Directions
                </a>
              )}
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 border border-royal-maroon/30 text-royal-maroon text-xs font-semibold rounded-lg hover:bg-warm-ivory transition-colors inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Us</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="px-4 py-2.5 border border-antique-gold/40 text-deep-burgundy text-xs font-semibold rounded-lg hover:bg-warm-ivory transition-colors cursor-pointer"
              >
                Contact Page
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
