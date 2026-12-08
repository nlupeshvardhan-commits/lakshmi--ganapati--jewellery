import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppEnquiryUrl,
  extractGoogleMapsEmbedSrc,
  generateBookingCode,
  isValidCustomerMobile,
  isValidEmailOptional,
  normalizeGoogleMapsUrls,
  sanitizeShopSettingsPayload,
} from './validators';

test('isValidCustomerMobile accepts valid 10-15 digit numbers and rejects short ones', () => {
  assert.equal(isValidCustomerMobile('+91 98765 43210'), true);
  assert.equal(isValidCustomerMobile('9876543210'), true);
  assert.equal(isValidCustomerMobile('12345'), false);
});

test('isValidEmailOptional allows empty string and rejects malformed emails', () => {
  assert.equal(isValidEmailOptional(''), true);
  assert.equal(isValidEmailOptional('customer@example.com'), true);
  assert.equal(isValidEmailOptional('not-an-email'), false);
});

test('generateBookingCode creates deterministic LGJ-prefixed reference', () => {
  const code = generateBookingCode(new Date('2026-12-08T10:00:00Z'), 'AB12CD');
  assert.equal(code, 'LGJ-20261208-AB12CD');
});

test('buildWhatsAppEnquiryUrl returns null when shop WhatsApp number is missing', () => {
  assert.equal(
    buildWhatsAppEnquiryUrl({
      whatsappNumber: '',
      productName: 'Temple Necklace',
      productCode: 'LGJ-G01',
      weightGrams: 42.5,
    }),
    null,
  );
});

test('buildWhatsAppEnquiryUrl formats prefilled enquiry message with product details', () => {
  const url = buildWhatsAppEnquiryUrl({
    whatsappNumber: '9876543210',
    productName: 'Lakshmi Temple Haar',
    productCode: 'LGJ-G01',
    weightGrams: 48,
    customerMessage: 'Is bridal customization available?',
  });
  assert.ok(url);
  assert.ok(url.startsWith('https://wa.me/919876543210?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.match(decoded, /Lakshmi Temple Haar/);
  assert.match(decoded, /LGJ-G01/);
  assert.match(decoded, /48 g/);
  assert.match(decoded, /Is bridal customization available/);
});

test('normalizeGoogleMapsUrls returns hasLocation=false when unconfigured', () => {
  const res = normalizeGoogleMapsUrls({ googleMapsUrl: '', googleMapsEmbedUrl: '' });
  assert.equal(res.hasLocation, false);
  assert.equal(res.directionsUrl, null);
  assert.equal(res.embedUrl, null);
});

test('extractGoogleMapsEmbedSrc extracts src from iframe snippet and supports maps.google.com', () => {
  const src = extractGoogleMapsEmbedSrc(
    '<iframe src="https://www.google.com/maps/embed?pb=!1m18" width="600"></iframe>',
  );
  assert.equal(src, 'https://www.google.com/maps/embed?pb=!1m18');

  const normalized = normalizeGoogleMapsUrls({
    googleMapsUrl: 'maps.app.goo.gl/test123',
    googleMapsEmbedUrl: 'https://maps.google.com/maps?q=Hyderabad&output=embed',
  });
  assert.equal(normalized.hasLocation, true);
  assert.equal(normalized.directionsUrl, 'https://maps.app.goo.gl/test123');
  assert.equal(normalized.embedUrl, 'https://maps.google.com/maps?q=Hyderabad&output=embed');
});

test('sanitizeShopSettingsPayload enforces blueprint bounds and safe numbers', () => {
  const clean = sanitizeShopSettingsPayload({
    shopName: '  Lakshmi Ganapati Jewellery ',
    tagline: 'TRUST • TRADITION • QUALITY',
    address: 'MG Road',
    phone: '+91 98765 43210',
    whatsappNumber: '919876543210',
    email: 'shop@example.com',
    openingHours: '10 AM - 8 PM',
    googleMapsUrl: 'maps.google.com/?q=17.385,78.486',
    googleMapsEmbedUrl: '<iframe src="https://www.google.com/maps/embed?pb=123"></iframe>',
    instagramUrl: 'instagram.com/lgj',
    facebookUrl: '',
    youtubeUrl: '',
    defaultGoldMakingPerGram: Number.NaN,
    defaultSilverMakingPerGram: -10,
    gstPercent: 3,
    aboutHeadline: 'Heritage',
    aboutStory: 'Story',
  });
  assert.equal(clean.shopName, 'Lakshmi Ganapati Jewellery');
  assert.equal(clean.googleMapsUrl, 'https://maps.google.com/?q=17.385,78.486');
  assert.equal(clean.googleMapsEmbedUrl, 'https://www.google.com/maps/embed?pb=123');
  assert.equal(clean.instagramUrl, 'https://instagram.com/lgj');
  assert.equal(clean.defaultGoldMakingPerGram, 450);
  assert.equal(clean.defaultSilverMakingPerGram, 0);
  assert.equal(clean.gstPercent, 3);
});

