import React from 'react';
import { Calculator } from 'lucide-react';
import { RatesBanner } from '../components/RatesBanner';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/pricing';

export const RatesPage: React.FC = () => {
  const { rateHistory, navigate } = useApp();

  return (
    <div className="bg-cream min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-6">
        <p className="text-xs uppercase tracking-[0.22em] text-royal-maroon font-semibold">
          Transparent Daily Board
        </p>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-1">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-deep-burgundy">
            Today&apos;s Gold &amp; Silver Rates
          </h1>
          <button
            type="button"
            onClick={() => navigate('calculator')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-royal-maroon text-champagne-gold text-sm font-medium rounded-lg hover:bg-deep-burgundy transition-colors self-start cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
            <span>Calculate Jewellery Price</span>
          </button>
        </div>
      </div>

      <RatesBanner />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-antique-gold/25 rounded-xl overflow-hidden">
          <div className="px-6 py-5 border-b border-antique-gold/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-deep-burgundy">
                Previous Rate History
              </h2>
              <p className="text-xs text-dark-text/65 mt-0.5">
                Every rate published or corrected by the shop administrator is recorded below.
              </p>
            </div>
          </div>

          {rateHistory.length === 0 ? (
            <div className="p-8 text-center text-sm text-dark-text/70">
              No rate history entries recorded yet. Once the shop publishes gold or silver rates, all updates appear here with timestamps.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-warm-ivory/60 text-xs uppercase text-dark-text/70 border-b border-antique-gold/20">
                  <tr>
                    <th className="py-3.5 px-5 font-semibold">Updated Date &amp; Time</th>
                    <th className="py-3.5 px-4 font-semibold">24K / g</th>
                    <th className="py-3.5 px-4 font-semibold">22K / g</th>
                    <th className="py-3.5 px-4 font-semibold">18K / g</th>
                    <th className="py-3.5 px-4 font-semibold">Silver / g</th>
                    <th className="py-3.5 px-4 font-semibold">Silver / kg</th>
                    <th className="py-3.5 px-5 font-semibold">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-antique-gold/15 tabular-nums">
                  {rateHistory.map((row, idx) => (
                    <tr key={`${row.updatedAt}-${idx}`} className="hover:bg-cream/60">
                      <td className="py-3.5 px-5 text-dark-text">
                        {row.updatedAt
                          ? new Date(row.updatedAt).toLocaleString('en-IN', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })
                          : '—'}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-deep-burgundy">
                        {formatINR(row.gold24K)}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-deep-burgundy">
                        {formatINR(row.gold22K)}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-deep-burgundy">
                        {formatINR(row.gold18K)}
                      </td>
                      <td className="py-3.5 px-4">{formatINR(row.silverPerGram)}</td>
                      <td className="py-3.5 px-4">{formatINR(row.silverPerKg)}</td>
                      <td className="py-3.5 px-5 text-xs text-dark-text/70">
                        {row.note || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
