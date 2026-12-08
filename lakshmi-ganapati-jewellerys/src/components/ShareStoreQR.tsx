import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, MessageCircle, QrCode, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildShareStoreWhatsAppUrl,
  DEFAULT_PUBLIC_SHARE_URL,
  resolvePublicStoreUrl,
} from '../utils/shareUrl';

interface ShareStoreQRProps {
  allowCustomUrl?: boolean;
}

export const ShareStoreQR: React.FC<ShareStoreQRProps> = ({ allowCustomUrl = false }) => {
  const { settings } = useApp();
  const defaultUrl =
    typeof window !== 'undefined'
      ? resolvePublicStoreUrl(window.location.origin)
      : DEFAULT_PUBLIC_SHARE_URL;

  const [shareUrl, setShareUrl] = useState(defaultUrl);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [qrError, setQrError] = useState('');

  const activeUrl = shareUrl.trim() || defaultUrl;

  useEffect(() => {
    let cancelled = false;
    setQrError('');
    QRCode.toDataURL(activeUrl, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#301019',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrError('Unable to generate QR code for this URL.');
      });
    return () => {
      cancelled = true;
    };
  }, [activeUrl]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(activeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadPosterPng = async () => {
    try {
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, activeUrl, {
        width: 440,
        margin: 2,
        errorCorrectionLevel: 'H',
        color: {
          dark: '#301019',
          light: '#FFFFFF',
        },
      });

      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 900;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Cream background
      ctx.fillStyle = '#FBF6EA';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Royal Maroon header band
      ctx.fillStyle = '#4A1522';
      ctx.fillRect(0, 0, canvas.width, 190);

      // Gold border accent
      ctx.strokeStyle = '#C69B45';
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

      ctx.fillStyle = '#E7CE91';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(settings.shopName.toUpperCase(), canvas.width / 2, 86);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 18px sans-serif';
      ctx.fillText('GOLD & SILVER JEWELLERY', canvas.width / 2, 126);

      ctx.fillStyle = '#E7CE91';
      ctx.font = '14px sans-serif';
      ctx.fillText(settings.tagline || 'TRUST • TRADITION • QUALITY', canvas.width / 2, 158);

      // White card behind QR
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(120, 235, 480, 480);
      ctx.strokeStyle = '#C69B45';
      ctx.lineWidth = 2;
      ctx.strokeRect(120, 235, 480, 480);

      ctx.drawImage(qrCanvas, 140, 255, 440, 440);

      ctx.fillStyle = '#301019';
      ctx.font = 'bold 22px Georgia, serif';
      ctx.fillText('Scan to Visit Our Online Store', canvas.width / 2, 765);

      ctx.fillStyle = '#4A1522';
      ctx.font = '16px sans-serif';
      ctx.fillText('Browse Gold & Silver · Daily Rates · Price Calculator · Pre-Book', canvas.width / 2, 798);

      ctx.fillStyle = '#302820';
      ctx.font = '13px monospace';
      const displayUrl = activeUrl.length > 64 ? `${activeUrl.slice(0, 61)}...` : activeUrl;
      ctx.fillText(displayUrl, canvas.width / 2, 845);

      const link = document.createElement('a');
      link.download = 'lakshmi-ganapati-jewellery-qr.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      // Ignore canvas export errors
    }
  };

  const handleDownloadSvg = async () => {
    try {
      const svgString = await QRCode.toString(activeUrl, {
        type: 'svg',
        width: 360,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#301019',
          light: '#FFFFFF',
        },
      });
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = 'lakshmi-ganapati-jewellery-qr.svg';
      link.href = blobUrl;
      link.click();
      URL.revokeObjectURL(blobUrl);
    } catch {
      // Ignore SVG export errors
    }
  };

  const whatsappShareUrl = buildShareStoreWhatsAppUrl(activeUrl, settings.shopName);

  return (
    <section
      aria-label="Share Store Link and QR Code"
      className="bg-white border border-antique-gold/25 rounded-2xl p-6 sm:p-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-royal-maroon font-semibold">
            <QrCode className="w-4 h-4 text-antique-gold" />
            <span>Share With Friends, Family &amp; Customers</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-deep-burgundy">
            Store Share Link &amp; Scannable QR Code
          </h2>
          <p className="text-sm text-dark-text/75 leading-relaxed">
            Share this direct link or let anyone scan the QR code to browse our Gold &amp; Silver collections, check daily shop rates, estimate prices, and submit pre-bookings from any phone.
          </p>

          <div className="space-y-2">
            <label
              htmlFor="store-share-url"
              className="block text-xs font-semibold text-dark-text"
            >
              Public Store Link
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="store-share-url"
                type="text"
                readOnly={!allowCustomUrl}
                value={shareUrl}
                onChange={(e) => setShareUrl(e.target.value)}
                className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm font-mono bg-cream/60 border border-antique-gold/35 rounded-lg text-deep-burgundy focus:outline-none focus:border-royal-maroon"
              />
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="px-4 py-2.5 bg-royal-maroon text-champagne-gold text-xs font-semibold rounded-lg hover:bg-deep-burgundy transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
              </button>
              {allowCustomUrl && shareUrl !== defaultUrl && (
                <button
                  type="button"
                  onClick={() => setShareUrl(defaultUrl)}
                  aria-label="Reset to default share URL"
                  className="px-3 py-2.5 border border-antique-gold/40 text-deep-burgundy text-xs font-medium rounded-lg hover:bg-warm-ivory inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 bg-antique-gold text-deep-burgundy text-xs font-semibold rounded-lg hover:bg-champagne-gold transition-colors inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Share on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => void handleDownloadPosterPng()}
              className="px-4 py-2.5 border border-royal-maroon/35 text-royal-maroon text-xs font-semibold rounded-lg hover:bg-warm-ivory transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download QR Card (PNG)</span>
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadSvg()}
              className="px-4 py-2.5 border border-antique-gold/40 text-deep-burgundy text-xs font-semibold rounded-lg hover:bg-warm-ivory transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download QR (SVG)</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex justify-center">
          <div className="bg-deep-burgundy text-champagne-gold border-2 border-antique-gold/50 rounded-2xl p-5 w-full max-w-[290px] text-center shadow-sm">
            <p className="font-serif text-lg font-bold text-champagne-gold leading-tight">
              {settings.shopName}
            </p>
            <p className="text-[10px] tracking-[0.22em] uppercase text-antique-gold mt-0.5 mb-4">
              Gold &amp; Silver Jewellery
            </p>

            <div className="bg-white rounded-xl p-3 inline-flex items-center justify-center">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR Code for ${settings.shopName}`}
                  className="w-48 h-48 block"
                />
              ) : (
                <div className="w-48 h-48 flex items-center justify-center text-xs text-deep-burgundy/60">
                  {qrError || 'Generating QR...'}
                </div>
              )}
            </div>

            <p className="mt-3 text-xs text-champagne-gold/90 font-medium">
              Scan with any camera to open store
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
