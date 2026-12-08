import React, { useState } from 'react';
import { MapPin, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppEnquiryUrl, sanitizePhoneDigits } from '../utils/validators';
import { LakshmiGanapatiEmblem } from './LakshmiGanapatiLogo';

export const Footer: React.FC = () => {
  const { settings, navigate, isAdmin } = useApp();
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const whatsappUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber: settings.whatsappNumber,
    customerMessage: 'Hello, I would like to enquire about your jewellery collection.',
  });
  const phoneDigits = sanitizePhoneDigits(settings.phone);

  return (
    <footer className="bg-deep-burgundy text-champagne-gold/90 border-t border-antique-gold/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <LakshmiGanapatiEmblem size={48} tone="maroon-gold" />
            <div>
              <p className="font-serif text-xl font-bold text-champagne-gold leading-tight">
                {settings.shopName}
              </p>
              <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold mt-0.5">
                {settings.tagline}
              </p>
            </div>
          </div>
          <p className="text-sm text-champagne-gold/75 leading-relaxed">
            Traditional gold and pure silver ornaments crafted with transparent pricing, verified weights, and personal showroom care.
          </p>
        </div>

        <div>
          <h3 className="font-serif text-lg font-semibold text-champagne-gold mb-4">
            Quick Links
          </h3>
          <ul className="space-y-2.5 text-sm text-champagne-gold/80">
            <li>
              <button
                type="button"
                onClick={() => navigate('gold')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Gold Jewellery
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('silver')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Silver Jewellery
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('rates')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Today&apos;s Gold &amp; Silver Rates
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('calculator')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Jewellery Price Calculator
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('prebook')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Pre-Booking
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Contact Us
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg font-semibold text-champagne-gold mb-4">
            Showroom &amp; Contact
          </h3>
          <div className="space-y-3 text-sm text-champagne-gold/80">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-antique-gold shrink-0 mt-0.5" />
              <span>
                {settings.address.trim()
                  ? settings.address
                  : 'Shop location will be updated soon.'}
              </span>
            </div>
            {phoneDigits ? (
              <a
                href={`tel:${phoneDigits}`}
                className="flex items-center gap-2.5 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-antique-gold shrink-0" />
                <span className="tabular-nums">{settings.phone}</span>
              </a>
            ) : (
              <p className="text-xs text-champagne-gold/60">
                Phone contact will be updated by shop owner.
              </p>
            )}
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-antique-gold/20 border border-antique-gold/40 text-champagne-gold text-xs font-medium hover:bg-antique-gold/30 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Shop Owner</span>
              </a>
            )}
            {settings.openingHours.trim() && (
              <p className="text-xs text-champagne-gold/70">
                Hours: {settings.openingHours}
              </p>
            )}
          </div>
        </div>

        <div>
          <h3 className="font-serif text-lg font-semibold text-champagne-gold mb-4">
            Customer Care
          </h3>
          <ul className="space-y-2.5 text-sm text-champagne-gold/80">
            <li>
              <button
                type="button"
                onClick={() => navigate('account')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Track Pre-Booking Status
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                About Us
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
            </li>
            {isAdmin && (
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-antique-gold/35 text-xs font-medium text-champagne-gold hover:bg-royal-maroon transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-antique-gold" />
                  <span>Owner Admin Dashboard</span>
                </button>
              </li>
            )}
          </ul>
          {(settings.instagramUrl || settings.facebookUrl || settings.youtubeUrl) && (
            <div className="mt-4 flex flex-wrap gap-3 text-xs">
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-white"
                >
                  Instagram
                </a>
              )}
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-white"
                >
                  Facebook
                </a>
              )}
              {settings.youtubeUrl && (
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-white"
                >
                  YouTube
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-antique-gold/20 py-5 px-4 sm:px-6 text-center text-xs text-champagne-gold/65">
        <p>
          &copy; {new Date().getFullYear()} {settings.shopName}. All rights reserved. Displayed prices are estimates subject to showroom weight verification and confirmation.
        </p>
      </div>

      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={legalModal === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
        >
          <div className="bg-cream text-dark-text max-w-lg w-full rounded-xl border border-antique-gold/40 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-2xl font-semibold text-deep-burgundy">
                {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close dialog"
                className="p-2 rounded-lg hover:bg-warm-ivory cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {legalModal === 'privacy' ? (
              <div className="space-y-3 text-sm text-dark-text/85 leading-relaxed">
                <p>
                  {settings.shopName} collects your name, mobile number, email address, and pre-booking preferences solely to coordinate product enquiries, verify reservations, and prepare items for showroom collection.
                </p>
                <p>
                  Customer contact details are never sold or shared publicly. Only authorized shop administrators can view booking and enquiry submissions.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-dark-text/85 leading-relaxed">
                <p>
                  All jewellery prices displayed online are estimates calculated from the latest rates updated by the shop administrator, item weight, making charges, and applicable taxes.
                </p>
                <p>
                  Pre-bookings start in Pending status and are confirmed only after manual review and confirmation by the shop owner. Final billing occurs after physical weight verification and purity checks at the showroom.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
};
