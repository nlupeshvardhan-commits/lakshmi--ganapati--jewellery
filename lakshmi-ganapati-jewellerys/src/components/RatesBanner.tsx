import React from 'react';
import { ArrowRight, Calculator, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/pricing';

interface RatesBannerProps {
  compact?: boolean;
}

export const RatesBanner: React.FC<RatesBannerProps> = ({ compact = false }) => {
  const { rates, navigate } = useApp();

  const updatedLabel = rates?.updatedAt
    ? new Date(rates.updatedAt).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : null;

  return (
    <section
      aria-label="Today's Gold and Silver Rates"
      className="bg-royal-maroon text-champagne-gold border-y border-antique-gold/30"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-antique-gold font-semibold">
              Shop Rate Board
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white mt-1">
              Today&apos;s Gold &amp; Silver Rates
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-champagne-gold/80">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-antique-gold" />
              {updatedLabel ? (
                <span>Last updated: {updatedLabel}</span>
              ) : (
                <span>Awaiting administrator rate update</span>
              )}
            </span>
            {compact && (
              <button
                type="button"
                onClick={() => navigate('rates')}
                className="inline-flex items-center gap-1 text-champagne-gold hover:text-white underline underline-offset-4 cursor-pointer"
              >
                <span>View Rate History</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {!rates ? (
          <div className="bg-deep-burgundy/70 border border-antique-gold/30 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="font-serif text-xl text-white">
                Shop rates are published manually by the administrator
              </p>
              <p className="text-sm text-champagne-gold/80 mt-1">
                Today&apos;s 24K, 22K, 18K gold and silver rates have not been entered yet. Displayed catalogue items will compute live estimates as soon as today&apos;s shop rates are published.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('calculator')}
              className="px-4 py-2.5 rounded-lg bg-antique-gold text-deep-burgundy text-xs font-semibold hover:bg-champagne-gold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>Open Calculator</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            <div className="bg-deep-burgundy/80 border border-antique-gold/30 rounded-xl p-4">
              <p className="text-xs text-champagne-gold/75">24K Gold / 1 g</p>
              <p className="font-serif text-2xl font-semibold text-white mt-1 tabular-nums">
                {formatINR(rates.gold24K)}
              </p>
            </div>
            <div className="bg-deep-burgundy/80 border border-antique-gold/30 rounded-xl p-4">
              <p className="text-xs text-champagne-gold/75">22K Gold / 1 g</p>
              <p className="font-serif text-2xl font-semibold text-white mt-1 tabular-nums">
                {formatINR(rates.gold22K)}
              </p>
            </div>
            <div className="bg-deep-burgundy/80 border border-antique-gold/30 rounded-xl p-4">
              <p className="text-xs text-champagne-gold/75">18K Gold / 1 g</p>
              <p className="font-serif text-2xl font-semibold text-white mt-1 tabular-nums">
                {formatINR(rates.gold18K)}
              </p>
            </div>
            <div className="bg-deep-burgundy/80 border border-antique-gold/30 rounded-xl p-4">
              <p className="text-xs text-champagne-gold/75">Silver / 1 g</p>
              <p className="font-serif text-2xl font-semibold text-white mt-1 tabular-nums">
                {formatINR(rates.silverPerGram)}
              </p>
            </div>
            <div className="bg-deep-burgundy/80 border border-antique-gold/30 rounded-xl p-4">
              <p className="text-xs text-champagne-gold/75">Silver / 10 g</p>
              <p className="font-serif text-2xl font-semibold text-white mt-1 tabular-nums">
                {formatINR(rates.silverPer10g)}
              </p>
            </div>
            <div className="bg-deep-burgundy/80 border border-antique-gold/30 rounded-xl p-4">
              <p className="text-xs text-champagne-gold/75">Silver / 1 kg</p>
              <p className="font-serif text-2xl font-semibold text-white mt-1 tabular-nums">
                {formatINR(rates.silverPerKg)}
              </p>
            </div>
          </div>
        )}

        <p className="mt-4 text-xs text-champagne-gold/70">
          Displayed prices are estimates. Final prices are subject to weight verification, purity, making charges and confirmation by the shop.
        </p>
      </div>
    </section>
  );
};
