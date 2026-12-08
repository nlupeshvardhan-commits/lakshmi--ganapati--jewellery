import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { ShareStoreQR } from '../components/ShareStoreQR';
import { useApp } from '../context/AppContext';
import {
  buildWhatsAppEnquiryUrl,
  isValidCustomerMobile,
  isValidEmailOptional,
  normalizeGoogleMapsUrls,
  sanitizePhoneDigits,
} from '../utils/validators';

export const ContactPage: React.FC = () => {
  const { settings, submitEnquiry, user } = useApp();

  const [name, setName] = useState(user?.displayName || '');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  const maps = normalizeGoogleMapsUrls({
    googleMapsUrl: settings.googleMapsUrl,
    googleMapsEmbedUrl: settings.googleMapsEmbedUrl,
  });
  const whatsappUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber: settings.whatsappNumber,
    customerMessage: 'Namaste, I have a question regarding Lakshmi Ganapati Jewellery.',
  });
  const phoneDigits = sanitizePhoneDigits(settings.phone);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!isValidCustomerMobile(mobile)) {
      setErrorMsg('Please enter a valid 10 to 15 digit mobile number.');
      return;
    }
    if (!isValidEmailOptional(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 2) {
      setErrorMsg('Please enter your message.');
      return;
    }

    setSubmitting(true);
    try {
      await submitEnquiry({
        type: 'contact',
        name,
        mobile,
        email,
        subject: subject.trim() || 'General Store Enquiry',
        message,
      });
      setSentSuccess(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not send your message. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cream min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-royal-maroon font-semibold">
            Find Our Shop &amp; Reach Out
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-deep-burgundy mt-1">
            Contact Us &amp; Store Location
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: CONTACT FORM */}
          <div className="lg:col-span-6 bg-white border border-antique-gold/25 rounded-2xl p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-deep-burgundy mb-2">
              Send Us a Message
            </h2>
            <p className="text-xs text-dark-text/70 mb-5">
              Your enquiry is stored securely and reviewed directly by our shop owner.
            </p>

            {sentSuccess ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
                <p className="font-serif text-xl font-semibold text-emerald-950">
                  Message Received
                </p>
                <p className="text-sm text-emerald-900/80">
                  Thank you for contacting {settings.shopName}. We will respond on your mobile number or email shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSentSuccess(false)}
                  className="px-4 py-2 bg-royal-maroon text-champagne-gold text-xs font-medium rounded-lg cursor-pointer"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <p className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                    {errorMsg}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-name" className="block text-xs font-semibold text-dark-text mb-1">
                      Name *
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-mobile" className="block text-xs font-semibold text-dark-text mb-1">
                      Mobile Number *
                    </label>
                    <input
                      id="c-mobile"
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
                  <label htmlFor="c-email" className="block text-xs font-semibold text-dark-text mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
                  />
                </div>

                <div>
                  <label htmlFor="c-subject" className="block text-xs font-semibold text-dark-text mb-1">
                    Subject
                  </label>
                  <input
                    id="c-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g., Custom wedding jewellery enquiry"
                    className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
                  />
                </div>

                <div>
                  <label htmlFor="c-message" className="block text-xs font-semibold text-dark-text mb-1">
                    Message *
                  </label>
                  <textarea
                    id="c-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-5 bg-royal-maroon text-champagne-gold text-sm font-semibold rounded-lg hover:bg-deep-burgundy disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                </button>
              </form>
            )}
          </div>

          {/* RIGHT: FIND OUR SHOP & GOOGLE MAPS */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white border border-antique-gold/25 rounded-2xl p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-deep-burgundy">
                {settings.shopName}
              </h2>

              <div className="space-y-3.5 text-sm text-dark-text/85">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-royal-maroon shrink-0 mt-1" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-dark-text/55">
                      Shop Address
                    </p>
                    <p className="mt-0.5">
                      {settings.address.trim()
                        ? settings.address
                        : 'Shop location will be updated soon.'}
                    </p>
                  </div>
                </div>

                {settings.openingHours.trim() && (
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-royal-maroon shrink-0 mt-1" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-dark-text/55">
                        Opening Hours
                      </p>
                      <p className="mt-0.5">{settings.openingHours}</p>
                    </div>
                  </div>
                )}

                {phoneDigits && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-royal-maroon shrink-0 mt-1" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-dark-text/55">
                        Phone Number
                      </p>
                      <a
                        href={`tel:${phoneDigits}`}
                        className="mt-0.5 inline-block font-medium hover:text-royal-maroon tabular-nums"
                      >
                        {settings.phone}
                      </a>
                    </div>
                  </div>
                )}

                {settings.email.trim() && (
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-royal-maroon shrink-0 mt-1" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-dark-text/55">
                        Email
                      </p>
                      <a
                        href={`mailto:${settings.email}`}
                        className="mt-0.5 inline-block hover:text-royal-maroon"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 bg-royal-maroon text-champagne-gold text-xs font-semibold rounded-lg hover:bg-deep-burgundy inline-flex items-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Message on WhatsApp</span>
                  </a>
                )}
                {maps.directionsUrl && (
                  <a
                    href={maps.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 border border-royal-maroon/35 text-royal-maroon text-xs font-semibold rounded-lg hover:bg-warm-ivory"
                  >
                    Get Directions
                  </a>
                )}
              </div>
            </div>

            <div className="bg-white border border-antique-gold/25 rounded-2xl overflow-hidden">
              {maps.embedUrl ? (
                <iframe
                  src={maps.embedUrl}
                  title="Lakshmi Ganapati Jewellery Google Maps"
                  className="w-full h-72 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="p-8 text-center">
                  <MapPin className="w-7 h-7 text-royal-maroon/50 mx-auto mb-2" />
                  <p className="font-serif text-lg font-semibold text-deep-burgundy">
                    {settings.address.trim() || maps.directionsUrl
                      ? 'Showroom Directions'
                      : 'Shop location will be updated soon.'}
                  </p>
                  <p className="text-xs text-dark-text/65 mt-1 max-w-sm mx-auto">
                    {maps.directionsUrl
                      ? 'Use the Get Directions button above to open the store location directly in Google Maps.'
                      : settings.address.trim()
                        ? 'Please refer to the showroom address above or reach out via phone or WhatsApp for directions.'
                        : 'Store directions and map preview will appear here once updated.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <ShareStoreQR />
      </div>
    </div>
  );
};
