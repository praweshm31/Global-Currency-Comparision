import { describe, it, expect } from 'vitest';
import {
  fetchLiveRates,
  convertAmount,
  formatCurrencyValue,
  getPPPAffordabilityScore,
  getBaselineRates,
  generateTrendPoints,
} from '../services/exchangeRateService';

describe('exchangeRateService Tests', () => {
  const mockRates: Record<string, number> = {
    USD: 1.0,
    EUR: 0.92,
    GBP: 0.79,
    INR: 83.5,
    JPY: 155.0,
    CAD: 1.36,
  };

  describe('convertAmount', () => {
    it('returns exact same amount if source and target currencies are identical', () => {
      expect(convertAmount(100, 'USD', 'USD', mockRates, 'USD')).toBe(100);
      expect(convertAmount(500, 'INR', 'INR', mockRates, 'USD')).toBe(500);
    });

    it('correctly converts from Base (USD) to Target (INR)', () => {
      const converted = convertAmount(100, 'USD', 'INR', mockRates, 'USD');
      expect(converted).toBeCloseTo(8350, 2);
    });

    it('correctly converts from Target (INR) to Base (USD)', () => {
      const converted = convertAmount(8350, 'INR', 'USD', mockRates, 'USD');
      expect(converted).toBeCloseTo(100, 2);
    });

    it('correctly calculates cross rates (e.g. EUR to INR)', () => {
      // 100 EUR -> (100 / 0.92 USD) * 83.5 INR = 9076.086
      const converted = convertAmount(100, 'EUR', 'INR', mockRates, 'USD');
      expect(converted).toBeCloseTo((100 / 0.92) * 83.5, 2);
    });

    it('handles missing or zero rate gracefully without throwing', () => {
      expect(convertAmount(100, 'UNKNOWN', 'USD', mockRates, 'USD')).toBe(100);
      expect(convertAmount(100, 'USD', 'UNKNOWN', mockRates, 'USD')).toBe(100);
    });
  });

  describe('formatCurrencyValue', () => {
    it('formats standard currencies with 2 decimal places and symbols', () => {
      expect(formatCurrencyValue(99.5, 'USD')).toBe('$99.50');
      expect(formatCurrencyValue(120.0, 'EUR')).toBe('€120.00');
    });

    it('formats zero minor unit currencies like JPY with 0 decimal places', () => {
      expect(formatCurrencyValue(15500, 'JPY')).toBe('¥15,500');
    });

    it('formats numbers with compact notation when option enabled', () => {
      expect(formatCurrencyValue(1500000, 'USD', { compact: true })).toBe('$1.5M');
      expect(formatCurrencyValue(250000, 'USD', { compact: true })).toBe('$250k');
    });

    it('handles NaN or Infinity safely', () => {
      expect(formatCurrencyValue(NaN, 'USD')).toBe('$ 0.00');
      expect(formatCurrencyValue(Infinity, 'USD')).toBe('$ 0.00');
    });
  });

  describe('getPPPAffordabilityScore', () => {
    it('scores low burden items as Very Affordable', () => {
      const result = getPPPAffordabilityScore(10, 1.0);
      expect(result.label).toBe('Very Affordable');
      expect(result.color).toBe('emerald');
    });

    it('scores high burden items relative to low PPP factors as Very Costly', () => {
      // $1000 USD in a country with PPP factor 0.3 (effectiveBurden = 3333.3)
      const result = getPPPAffordabilityScore(1000, 0.3);
      expect(result.label).toBe('Very Costly');
      expect(result.color).toBe('rose');
    });

    it('classifies intermediate burden categories correctly', () => {
      expect(getPPPAffordabilityScore(50, 1.0).label).toBe('Affordable');
      expect(getPPPAffordabilityScore(200, 1.0).label).toBe('Moderate');
      expect(getPPPAffordabilityScore(600, 1.0).label).toBe('Costly');
    });
  });

  describe('getBaselineRates', () => {
    it('generates a full matrix of baseline fallback rates for USD', () => {
      const baseline = getBaselineRates('USD');
      expect(baseline.base).toBe('USD');
      expect(baseline.isFallback).toBe(true);
      expect(Object.keys(baseline.rates).length).toBeGreaterThan(150);
      expect(baseline.rates['EUR']).toBeGreaterThan(0);
      expect(baseline.rates['INR']).toBeGreaterThan(0);
    });

    it('generates normalized cross rates when base is non-USD (e.g. INR)', () => {
      const baseline = getBaselineRates('INR');
      expect(baseline.base).toBe('INR');
      expect(baseline.rates['INR']).toBeCloseTo(1.0, 4);
    });
  });

  describe('fetchLiveRates', () => {
    it('successfully fetches and parses live rates with forceRefresh', async () => {
      const result = await fetchLiveRates('USD', false);
      expect(result).toBeDefined();
      expect(result.base).toBe('USD');
      expect(result.rates).toBeDefined();
      expect(Object.keys(result.rates).length).toBeGreaterThan(100);
      expect(result.rates['USD']).toBe(1.0);
    });
  });

  describe('generateTrendPoints', () => {
    it('generates exactly 7 historical data points with the last point matching the current rate', () => {
      const points = generateTrendPoints('EUR', 0.92);
      expect(points).toHaveLength(7);
      expect(points[6]).toBe(0.92);
      points.forEach((p) => {
        expect(p).toBeGreaterThan(0);
      });
    });
  });
});
