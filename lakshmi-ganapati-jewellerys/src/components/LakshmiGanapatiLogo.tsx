import React from 'react';

interface LogoProps {
  variant?: 'main' | 'transparent' | 'compact' | 'admin';
  className?: string;
}

/**
 * Original devotional emblem uniting Goddess Lakshmi (left) and Lord Ganesha (right)
 * framed inside a traditional circular Indian temple arch medallion.
 */
export const LakshmiGanapatiEmblem: React.FC<{
  size?: number;
  tone?: 'maroon-gold' | 'transparent-gold' | 'transparent-maroon';
}> = ({ size = 64, tone = 'maroon-gold' }) => {
  const uid = React.useId().replace(/:/g, '');
  const isTransparent = tone !== 'maroon-gold';
  const strokePrimary = tone === 'transparent-maroon' ? '#4A1522' : `url(#goldGrad-${uid})`;
  const fillGold = tone === 'transparent-maroon' ? '#4A1522' : `url(#goldGrad-${uid})`;
  const fillSoft = tone === 'transparent-maroon' ? '#7A2A3B' : '#E7CE91';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id={`goldGrad-${uid}`} x1="12" y1="10" x2="108" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5E1A4" />
          <stop offset="45%" stopColor="#C69B45" />
          <stop offset="100%" stopColor="#946B1E" />
        </linearGradient>
        <radialGradient id={`maroonGrad-${uid}`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#5D1B2B" />
          <stop offset="100%" stopColor="#301019" />
        </radialGradient>
      </defs>

      {/* Outer Medallion Base */}
      {!isTransparent && (
        <circle cx="60" cy="60" r="56" fill={`url(#maroonGrad-${uid})`} />
      )}

      {/* Ornamental Outer & Inner Temple Rings */}
      <circle cx="60" cy="60" r="55" stroke={strokePrimary} strokeWidth="2.4" />
      <circle
        cx="60"
        cy="60"
        r="50"
        stroke={strokePrimary}
        strokeWidth="1"
        strokeDasharray="2.5 2.5"
      />
      <circle cx="60" cy="60" r="46" stroke={strokePrimary} strokeWidth="0.9" strokeOpacity="0.65" />

      {/* Top Kalash / Temple Prabhavali Crown */}
      <path
        d="M60 11 L63.5 18.5 L56.5 18.5 Z"
        fill={fillSoft}
      />
      <path
        d="M28 42 C28 24, 42 18, 60 18 C78 18, 92 24, 92 42"
        stroke={strokePrimary}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Central Sacred Flame / Bindu */}
      <circle cx="60" cy="23.5" r="2.2" fill={fillSoft} />

      {/* Symmetrical Lotus Pedestal Base */}
      <path
        d="M22 86 Q60 99 98 86 Q79 90 60 87 Q41 90 22 86 Z"
        fill={fillGold}
      />
      <path
        d="M30 85 C34 78, 43 78, 47 85 C51 77, 57 76, 60 84 C63 76, 69 77, 73 85 C77 78, 86 78, 90 85"
        stroke={fillSoft}
        strokeWidth="1.2"
        fill="none"
      />

      {/* LEFT DEITY: GODDESS LAKSHMI (Lotus Crown, Upper Lotus Hands, Graceful Drape) */}
      <g>
        {/* Halo */}
        <circle cx="43" cy="43" r="9.5" stroke={fillSoft} strokeWidth="0.9" strokeDasharray="1.5 1.5" />
        {/* Mukut Crown */}
        <path d="M39.5 38 L43 31 L46.5 38 Z" fill={fillGold} />
        {/* Head */}
        <circle cx="43" cy="42.5" r="4.3" fill={fillSoft} />
        {/* Raised Arms holding Lotus Buds */}
        <path
          d="M38.5 52 C33 49, 31 44, 33 40"
          stroke={fillGold}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="32.8" cy="38.5" r="2" fill={fillSoft} />
        <path
          d="M47.5 52 C52 49, 53.5 44, 52 40"
          stroke={fillGold}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="52.2" cy="38.5" r="2" fill={fillSoft} />
        {/* Torso & Padmasana Seated Saree Drape */}
        <path
          d="M38 51 C38 47.5, 48 47.5, 48 51 L51 66 C51 70, 54 75, 49 77 L37 77 C32 75, 35 70, 35 66 Z"
          fill={fillGold}
        />
        {/* Golden Necklace Motif */}
        <path d="M39.5 49.5 Q43 53 46.5 49.5" stroke="#4A1522" strokeWidth="1" fill="none" />
      </g>

      {/* RIGHT DEITY: LORD GANESHA (Crown, Curved Trunk, Ears, Seated Form) */}
      <g>
        {/* Halo */}
        <circle cx="77" cy="43" r="9.5" stroke={fillSoft} strokeWidth="0.9" strokeDasharray="1.5 1.5" />
        {/* Mukut Crown */}
        <path d="M73.5 38 L77 31 L80.5 38 Z" fill={fillGold} />
        {/* Ears */}
        <ellipse cx="70.8" cy="43" rx="2.6" ry="4" fill={fillGold} />
        <ellipse cx="83.2" cy="43" rx="2.6" ry="4" fill={fillGold} />
        {/* Head */}
        <circle cx="77" cy="42.5" r="4.6" fill={fillSoft} />
        {/* Signature Curved Ganesha Trunk */}
        <path
          d="M77 44.5 C77 48.5, 75.5 51.5, 72.5 51.5 C71.2 51.5, 70.6 50.4, 71.4 49.6"
          stroke={fillSoft}
          strokeWidth="2.1"
          strokeLinecap="round"
          fill="none"
        />
        {/* Upper Arms */}
        <path
          d="M71 53 C67 50, 66 45, 67.5 41"
          stroke={fillGold}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M83 53 C87 50, 88 45, 86.5 41"
          stroke={fillGold}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        {/* Seated Form */}
        <path
          d="M71 52 C71 48, 83 48, 83 52 L86.5 66 C87 71, 88 75, 83 77 L71 77 C66 75, 67 71, 67.5 66 Z"
          fill={fillGold}
        />
        {/* Sacred Sash */}
        <path d="M72.5 53 L82 65" stroke="#4A1522" strokeWidth="1" strokeLinecap="round" />
      </g>

      {/* Bottom Sacred Dot Ornament */}
      <circle cx="60" cy="100" r="1.8" fill={fillSoft} />
    </svg>
  );
};

export const LakshmiGanapatiLogo: React.FC<LogoProps> = ({
  variant = 'main',
  className = '',
}) => {
  if (variant === 'compact') {
    return (
      <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
        <LakshmiGanapatiEmblem size={38} tone="maroon-gold" />
        <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-deep-burgundy">
          Lakshmi Ganapati
        </span>
      </span>
    );
  }

  if (variant === 'admin') {
    return (
      <div className={`inline-flex items-center gap-3 ${className}`}>
        <LakshmiGanapatiEmblem size={44} tone="maroon-gold" />
        <div>
          <p className="font-serif text-lg font-bold leading-tight text-champagne-gold">
            Lakshmi Ganapati Jewellery
          </p>
          <p className="text-[11px] tracking-[0.18em] uppercase text-champagne-gold/75">
            Admin Console
          </p>
        </div>
      </div>
    );
  }

  if (variant === 'transparent') {
    return (
      <div className={`inline-flex flex-col items-center text-center ${className}`}>
        <LakshmiGanapatiEmblem size={88} tone="transparent-maroon" />
        <span className="mt-2 font-serif text-2xl font-bold tracking-wide text-royal-maroon">
          LAKSHMI GANAPATI JEWELLERY
        </span>
        <span className="mt-0.5 text-[11px] tracking-[0.26em] uppercase text-antique-gold font-semibold">
          TRUST • TRADITION • QUALITY
        </span>
      </div>
    );
  }

  // 'main' variant (Hero / Dark Maroon Backdrops)
  return (
    <div className={`inline-flex flex-col items-center text-center ${className}`}>
      <LakshmiGanapatiEmblem size={96} tone="maroon-gold" />
      <span className="mt-3 font-serif text-2xl sm:text-3xl font-bold tracking-[0.06em] text-champagne-gold">
        LAKSHMI GANAPATI JEWELLERY
      </span>
      <span className="mt-1 text-xs tracking-[0.28em] uppercase text-champagne-gold/85">
        TRUST • TRADITION • QUALITY
      </span>
    </div>
  );
};
