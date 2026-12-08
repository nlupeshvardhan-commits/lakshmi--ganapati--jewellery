export const DEFAULT_PUBLIC_SHARE_URL =
  'https://ais-pre-h6okvbhspfcogjx477xjmq-468672249733.asia-east1.run.app';

export function resolvePublicStoreUrl(currentOrigin?: string): string {
  const trimmed = (currentOrigin || '').trim().replace(/\/+$/, '');
  if (!trimmed) return DEFAULT_PUBLIC_SHARE_URL;

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === '0.0.0.0'
    ) {
      return DEFAULT_PUBLIC_SHARE_URL;
    }
    if (parsed.hostname.startsWith('ais-dev-')) {
      parsed.hostname = parsed.hostname.replace(/^ais-dev-/, 'ais-pre-');
    }
    return parsed.origin;
  } catch {
    return DEFAULT_PUBLIC_SHARE_URL;
  }
}

export function buildShareStoreWhatsAppUrl(
  storeUrl: string,
  shopName = 'Lakshmi Ganapati Jewellery',
): string {
  const safeUrl = storeUrl.trim() || DEFAULT_PUBLIC_SHARE_URL;
  const text = `Namaste! Explore ${shopName} — Fine Gold & Silver Jewellery, today's rates, price calculator, and online pre-booking:\n${safeUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
