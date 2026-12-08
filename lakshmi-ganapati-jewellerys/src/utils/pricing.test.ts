import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateJewelleryPrice,
  convertToGrams,
  formatINR,
  getRatePerGramForPurity,
} from './pricing';

test('convertToGrams handles grams and kilograms accurately', () => {
  assert.equal(convertToGrams(12.5, 'g'), 12.5);
  assert.equal(convertToGrams(1.25, 'kg'), 1250);
  assert.equal(convertToGrams(-5, 'g'), 0);
});

test('getRatePerGramForPurity selects matching rate or null when unconfigured', () => {
  const rates = {
    gold24K: 7850,
    gold22K: 7200,
    gold18K: 5900,
    silverPerGram: 98,
  };
  assert.equal(getRatePerGramForPurity(rates, 'gold', '24K'), 7850);
  assert.equal(getRatePerGramForPurity(rates, 'gold', '22K'), 7200);
  assert.equal(getRatePerGramForPurity(rates, 'gold', '18K'), 5900);
  assert.equal(getRatePerGramForPurity(rates, 'silver', '999 Silver'), 98);
  assert.equal(getRatePerGramForPurity(rates, 'silver', '925 Sterling'), 90.65);
  assert.equal(getRatePerGramForPurity(null, 'gold', '22K'), null);
});

test('calculateJewelleryPrice computes metal value, making charges, and configurable GST', () => {
  const result = calculateJewelleryPrice({
    weight: 10,
    unit: 'g',
    ratePerGram: 7200,
    makingChargesPerGram: 450,
    taxPercent: 3,
  });

  assert.equal(result.weightGrams, 10);
  assert.equal(result.metalValue, 72000);
  assert.equal(result.makingCharges, 4500);
  assert.equal(result.subtotal, 76500);
  assert.equal(result.taxAmount, 2295);
  assert.equal(result.estimatedTotal, 78795);
});

test('calculateJewelleryPrice supports kg conversion for silver', () => {
  const result = calculateJewelleryPrice({
    weight: 1,
    unit: 'kg',
    ratePerGram: 95,
    makingChargesPerGram: 15,
    taxPercent: 3,
  });

  assert.equal(result.weightGrams, 1000);
  assert.equal(result.metalValue, 95000);
  assert.equal(result.makingCharges, 15000);
  assert.equal(result.subtotal, 110000);
  assert.equal(result.taxAmount, 3300);
  assert.equal(result.estimatedTotal, 113300);
});

test('formatINR formats Indian currency grouping cleanly', () => {
  assert.equal(formatINR(125000), '₹1,25,000');
  assert.equal(formatINR(null), '₹ —');
});
