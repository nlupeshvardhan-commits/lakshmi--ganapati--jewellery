import React, { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateJewelleryPrice,
  formatINR,
  getRatePerGramForPurity,
  MetalType,
  Purity,
  WeightUnit,
} from '../utils/pricing';

export const CalculatorPage: React.FC = () => {
  const { rates, settings, navigate } = useApp();

  const [metalType, setMetalType] = useState<MetalType>('gold');
  const [purity, setPurity] = useState<Purity>('22K');
  const [weightInput, setWeightInput] = useState<string>('10');
  const [unit, setUnit] = useState<WeightUnit>('g');
  const [customRateInput, setCustomRateInput] = useState<string>('');

  const handleMetalSwitch = (next: MetalType) => {
    setMetalType(next);
    setPurity(next === 'gold' ? '22K' : '999 Silver');
  };

  const shopRatePerGram = getRatePerGramForPurity(rates, metalType, purity);
  const parsedCustomRate = Number(customRateInput);
  const effectiveRate =
    shopRatePerGram !== null
      ? shopRatePerGram
      : Number.isFinite(parsedCustomRate) && parsedCustomRate > 0
        ? parsedCustomRate
        : 0;

  const makingChargesPerGram =
    metalType === 'gold'
      ? settings.defaultGoldMakingPerGram
      : settings.defaultSilverMakingPerGram;

  const weightNum = Math.max(0, Number(weightInput) || 0);

  const breakdown = useMemo(
    () =>
      calculateJewelleryPrice({
        weight: weightNum,
        unit,
        ratePerGram: effectiveRate,
        makingChargesPerGram,
        taxPercent: settings.gstPercent,
      }),
    [weightNum, unit, effectiveRate, makingChargesPerGram, settings.gstPercent],
  );

  return (
    <div className="bg-cream min-h-screen py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-royal-maroon font-semibold">
            Instant Estimate Tool
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-deep-burgundy mt-1">
            Gold &amp; Silver Jewellery Price Calculator
          </h1>
          <p className="text-sm text-dark-text/75 mt-2 max-w-2xl">
            Calculate estimated gold and silver jewellery costs using shop rates, making charges, and applicable tax settings.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: INPUT CONTROLS */}
          <div className="lg:col-span-6 bg-white border border-antique-gold/25 rounded-2xl p-6 sm:p-8 space-y-5">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-dark-text/70 mb-2">
                Select Metal
              </span>
              <div className="grid grid-cols-2 gap-2 p-1 bg-warm-ivory rounded-xl">
                <button
                  type="button"
                  onClick={() => handleMetalSwitch('gold')}
                  className={`py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                    metalType === 'gold'
                      ? 'bg-royal-maroon text-champagne-gold'
                      : 'text-deep-burgundy hover:bg-white/60'
                  }`}
                >
                  Gold
                </button>
                <button
                  type="button"
                  onClick={() => handleMetalSwitch('silver')}
                  className={`py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                    metalType === 'silver'
                      ? 'bg-royal-maroon text-champagne-gold'
                      : 'text-deep-burgundy hover:bg-white/60'
                  }`}
                >
                  Silver
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="calc-purity"
                className="block text-xs font-semibold uppercase tracking-wider text-dark-text/70 mb-2"
              >
                Purity
              </label>
              <select
                id="calc-purity"
                value={purity}
                onChange={(e) => setPurity(e.target.value as Purity)}
                className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg bg-white focus:outline-none focus:border-royal-maroon"
              >
                {metalType === 'gold' ? (
                  <>
                    <option value="24K">24K Gold (99.9%)</option>
                    <option value="22K">22K Gold (91.6%)</option>
                    <option value="18K">18K Gold (75.0%)</option>
                  </>
                ) : (
                  <>
                    <option value="999 Silver">999 Pure Silver</option>
                    <option value="925 Sterling">925 Sterling Silver</option>
                  </>
                )}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="calc-weight"
                  className="block text-xs font-semibold uppercase tracking-wider text-dark-text/70 mb-2"
                >
                  Weight
                </label>
                <input
                  id="calc-weight"
                  type="number"
                  min="0"
                  step="0.01"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg bg-white tabular-nums focus:outline-none focus:border-royal-maroon"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-unit"
                  className="block text-xs font-semibold uppercase tracking-wider text-dark-text/70 mb-2"
                >
                  Unit
                </label>
                <select
                  id="calc-unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as WeightUnit)}
                  className="w-full px-3.5 py-2.5 text-sm border border-antique-gold/35 rounded-lg bg-white focus:outline-none focus:border-royal-maroon"
                >
                  <option value="g">Grams (g)</option>
                  <option value="kg">Kilograms (kg)</option>
                </select>
              </div>
            </div>

            {shopRatePerGram === null && (
              <div className="bg-warm-ivory/70 border border-antique-gold/35 rounded-xl p-4 space-y-2">
                <p className="text-xs font-semibold text-royal-maroon">
                  Shop rate not yet published by administrator
                </p>
                <p className="text-xs text-dark-text/75">
                  Enter a reference rate per gram below to preview an estimate, or check back once the shop publishes today&apos;s rates.
                </p>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={customRateInput}
                  onChange={(e) => setCustomRateInput(e.target.value)}
                  placeholder={`Reference ${purity} rate per gram (₹)`}
                  aria-label="Reference rate per gram in INR"
                  className="w-full px-3 py-2 text-sm border border-antique-gold/40 rounded-lg bg-white tabular-nums focus:outline-none focus:border-royal-maroon"
                />
              </div>
            )}
          </div>

          {/* RIGHT: BREAKDOWN CARD */}
          <div className="lg:col-span-6 bg-royal-maroon text-champagne-gold rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-antique-gold/25 pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-antique-gold">
                  Estimated Breakdown
                </p>
                <h2 className="font-serif text-2xl font-semibold text-white mt-0.5">
                  {purity} {metalType === 'gold' ? 'Gold' : 'Silver'} Estimate
                </h2>
              </div>
              <Calculator className="w-6 h-6 text-antique-gold" />
            </div>

            <div className="space-y-3 text-sm tabular-nums">
              <div className="flex justify-between text-champagne-gold/85">
                <span>Converted Weight</span>
                <span className="text-white font-medium">
                  {breakdown.weightGrams.toLocaleString('en-IN')} g
                </span>
              </div>
              <div className="flex justify-between text-champagne-gold/85">
                <span>Applied Rate / Gram</span>
                <span className="text-white font-medium">
                  {effectiveRate > 0 ? formatINR(effectiveRate) : 'Not set'}
                </span>
              </div>
              <div className="flex justify-between text-champagne-gold/85">
                <span>Metal Value (Weight &times; Rate)</span>
                <span className="text-white font-medium">{formatINR(breakdown.metalValue)}</span>
              </div>
              <div className="flex justify-between text-champagne-gold/85">
                <span>Making Charges ({formatINR(makingChargesPerGram)}/g)</span>
                <span className="text-white font-medium">{formatINR(breakdown.makingCharges)}</span>
              </div>
              <div className="flex justify-between text-champagne-gold/85">
                <span>Applicable Tax (GST {breakdown.taxPercent}%)</span>
                <span className="text-white font-medium">{formatINR(breakdown.taxAmount)}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-antique-gold/30 flex items-baseline justify-between">
              <span className="font-serif text-xl text-white">Estimated Total</span>
              <span className="font-serif text-3xl sm:text-4xl font-bold text-champagne-gold tabular-nums">
                {effectiveRate > 0 ? formatINR(breakdown.estimatedTotal) : '₹ —'}
              </span>
            </div>

            <p className="text-xs text-champagne-gold/75 leading-relaxed">
              Displayed prices are estimates. Final prices are subject to weight verification, purity, making charges and confirmation by the shop.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('prebook')}
                className="px-5 py-2.5 bg-antique-gold text-deep-burgundy text-sm font-semibold rounded-lg hover:bg-champagne-gold transition-colors cursor-pointer"
              >
                Pre-Book Jewellery
              </button>
              <button
                type="button"
                onClick={() => navigate('rates')}
                className="px-5 py-2.5 border border-champagne-gold/40 text-champagne-gold text-sm font-medium rounded-lg hover:bg-deep-burgundy transition-colors cursor-pointer"
              >
                View Today&apos;s Rates
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
