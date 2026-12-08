export function sanitizePhoneDigits(phone: string | null | undefined): string {
  if (!phone) return '';
  return phone.replace(/[^0-9]/g, '');
}

export function isValidCustomerMobile(mobile: string): boolean {
  const digits = sanitizePhoneDigits(mobile);
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidEmailOptional(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed) return true;
  if (trimmed.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function generateBookingCode(date: Date = new Date(), randomSuffix?: string): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const suffix =
    randomSuffix && /^[A-Z0-9]{4,8}$/.test(randomSuffix)
      ? randomSuffix
      : Math.random().toString(36).substring(2, 6).toUpperCase() +
        String(Math.floor(10 + Math.random() * 89));
  return `LGJ-${yyyy}${mm}${dd}-${suffix}`;
}

export function buildWhatsAppEnquiryUrl(params: {
  whatsappNumber: string | null | undefined;
  productName?: string;
  productCode?: string;
  weightGrams?: number;
  customerMessage?: string;
}): string | null {
  const rawDigits = sanitizePhoneDigits(params.whatsappNumber);
  if (rawDigits.length < 10) return null;
  const intlNumber = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;

  const lines: string[] = [
    'Namaste Lakshmi Ganapati Jewellery,',
  ];
  if (params.productName) {
    lines.push(`I would like to enquire about: ${params.productName}`);
  }
  if (params.productCode) {
    lines.push(`Product ID: ${params.productCode}`);
  }
  if (params.weightGrams && params.weightGrams > 0) {
    lines.push(`Weight: ${params.weightGrams} g`);
  }
  if (params.customerMessage && params.customerMessage.trim()) {
    lines.push(`Enquiry: ${params.customerMessage.trim()}`);
  } else {
    lines.push('Enquiry: Please share availability and final price details.');
  }

  return `https://wa.me/${intlNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function normalizeOptionalHttpUrl(input: string | null | undefined): string {
  const trimmed = (input ?? '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(?:\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export function extractGoogleMapsEmbedSrc(input: string | null | undefined): string {
  const trimmed = (input ?? '').trim();
  if (!trimmed) return '';
  const iframeMatch = trimmed.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i);
  const candidate = iframeMatch ? iframeMatch[1].trim() : trimmed;
  return normalizeOptionalHttpUrl(candidate);
}

export function normalizeGoogleMapsUrls(params: {
  googleMapsUrl?: string | null;
  googleMapsEmbedUrl?: string | null;
}): {
  hasLocation: boolean;
  directionsUrl: string | null;
  embedUrl: string | null;
} {
  const rawLink = normalizeOptionalHttpUrl(params.googleMapsUrl);
  const rawEmbed = extractGoogleMapsEmbedSrc(params.googleMapsEmbedUrl);

  const isSafeHttp = (url: string) => /^https:\/\/[^\s]+$/i.test(url);
  const isGoogleMapsHost = (url: string) =>
    /(?:^https:\/\/(?:www\.)?google\.com\/maps|^https:\/\/maps\.google\.com\/)/i.test(url);

  const directionsUrl = isSafeHttp(rawLink) ? rawLink : null;

  let embedUrl: string | null = null;
  if (isSafeHttp(rawEmbed) && isGoogleMapsHost(rawEmbed)) {
    embedUrl = rawEmbed;
  } else if (directionsUrl && isGoogleMapsHost(directionsUrl) && directionsUrl.includes('output=embed')) {
    embedUrl = directionsUrl;
  }

  return {
    hasLocation: Boolean(directionsUrl || embedUrl),
    directionsUrl,
    embedUrl,
  };
}

export interface ShopSettingsInput {
  shopName: string;
  tagline: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  openingHours: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  defaultGoldMakingPerGram: number;
  defaultSilverMakingPerGram: number;
  gstPercent: number;
  aboutHeadline: string;
  aboutStory: string;
}

export function sanitizeShopSettingsPayload(input: ShopSettingsInput): ShopSettingsInput {
  const clampNum = (val: number, min: number, max: number, fallback: number) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  };

  const clampStr = (val: string | null | undefined, max: number) =>
    (val ?? '').trim().slice(0, max);

  const shopName = clampStr(input.shopName, 120);
  const tagline = clampStr(input.tagline, 120);

  return {
    shopName: shopName.length >= 2 ? shopName : 'Lakshmi Ganapati Jewellery',
    tagline: tagline.length >= 2 ? tagline : 'TRUST • TRADITION • QUALITY',
    address: clampStr(input.address, 600),
    phone: clampStr(input.phone, 30),
    whatsappNumber: clampStr(input.whatsappNumber, 30),
    email: clampStr(input.email, 160),
    openingHours: clampStr(input.openingHours, 200),
    googleMapsUrl: clampStr(normalizeOptionalHttpUrl(input.googleMapsUrl), 2000),
    googleMapsEmbedUrl: clampStr(extractGoogleMapsEmbedSrc(input.googleMapsEmbedUrl), 2500),
    instagramUrl: clampStr(normalizeOptionalHttpUrl(input.instagramUrl), 300),
    facebookUrl: clampStr(normalizeOptionalHttpUrl(input.facebookUrl), 300),
    youtubeUrl: clampStr(normalizeOptionalHttpUrl(input.youtubeUrl), 300),
    defaultGoldMakingPerGram: clampNum(input.defaultGoldMakingPerGram, 0, 100000, 450),
    defaultSilverMakingPerGram: clampNum(input.defaultSilverMakingPerGram, 0, 50000, 35),
    gstPercent: clampNum(input.gstPercent, 0, 50, 3),
    aboutHeadline: clampStr(input.aboutHeadline, 200),
    aboutStory: clampStr(input.aboutStory, 4000),
  };
}

