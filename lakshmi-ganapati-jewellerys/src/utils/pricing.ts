export type MetalType = 'gold' | 'silver';
export type GoldPurity = '24K' | '22K' | '18K';
export type SilverPurity = '999 Silver' | '925 Sterling';
export type Purity = GoldPurity | SilverPurity;
export type WeightUnit = 'g' | 'kg';

export interface MetalRatesData {
  gold24K: number;
  gold22K: number;
  gold18K: number;
  silverPerGram: number;
  silverPer10g: number;
  silverPerKg: number;
  note?: string;
  updatedAt: string;
  updatedBy?: string;
  updatedByEmail?: string;
}

export interface TaxAndMakingConfig {
  defaultGoldMakingPerGram: number;
  defaultSilverMakingPerGram: number;
  gstPercent: number;
}

export interface PriceBreakdown {
  weightGrams: number;
  ratePerGram: number;
  metalValue: number;
  makingCharges: number;
  subtotal: number;
  taxPercent: number;
  taxAmount: number;
  estimatedTotal: number;
}

export function convertToGrams(weight: number, unit: WeightUnit): number {
  if (!Number.isFinite(weight) || weight <= 0) return 0;
  return unit === 'kg' ? Number((weight * 1000).toFixed(4)) : Number(weight.toFixed(4));
}

export function getRatePerGramForPurity(
  rates: Pick<MetalRatesData, 'gold24K' | 'gold22K' | 'gold18K' | 'silverPerGram'> | null | undefined,
  metalType: MetalType,
  purity: Purity,
): number | null {
  if (!rates) return null;
  if (metalType === 'gold') {
    if (purity === '24K') return rates.gold24K > 0 ? rates.gold24K : null;
    if (purity === '22K') return rates.gold22K > 0 ? rates.gold22K : null;
    if (purity === '18K') return rates.gold18K > 0 ? rates.gold18K : null;
    return rates.gold22K > 0 ? rates.gold22K : null;
  }
  if (purity === '925 Sterling') {
    return rates.silverPerGram > 0 ? Number((rates.silverPerGram * 0.925).toFixed(2)) : null;
  }
  return rates.silverPerGram > 0 ? rates.silverPerGram : null;
}

export function calculateJewelleryPrice(params: {
  weight: number;
  unit: WeightUnit;
  ratePerGram: number;
  makingChargesPerGram: number;
  taxPercent: number;
}): PriceBreakdown {
  const weightGrams = convertToGrams(params.weight, params.unit);
  const safeRate = Number.isFinite(params.ratePerGram) && params.ratePerGram > 0 ? params.ratePerGram : 0;
  const safeMaking =
    Number.isFinite(params.makingChargesPerGram) && params.makingChargesPerGram >= 0
      ? params.makingChargesPerGram
      : 0;
  const safeTax =
    Number.isFinite(params.taxPercent) && params.taxPercent >= 0 ? params.taxPercent : 0;

  const metalValue = Math.round(weightGrams * safeRate);
  const makingCharges = Math.round(weightGrams * safeMaking);
  const subtotal = metalValue + makingCharges;
  const taxAmount = Math.round((subtotal * safeTax) / 100);
  const estimatedTotal = subtotal + taxAmount;

  return {
    weightGrams,
    ratePerGram: safeRate,
    metalValue,
    makingCharges,
    subtotal,
    taxPercent: safeTax,
    taxAmount,
    estimatedTotal,
  };
}

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return '₹ —';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatWeight(grams: number): string {
  if (!Number.isFinite(grams) || grams <= 0) return '0 g';
  if (grams >= 1000) {
    return `${(grams / 1000).toFixed(3)} kg (${grams.toLocaleString('en-IN')} g)`;
  }
  return `${Number(grams.toFixed(2))} g`;
}
