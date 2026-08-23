import { describe, it, expect } from 'vitest';
import { ALL_CURRENCIES, CURRENCY_MAP, POPULAR_CURRENCIES } from '../data/currencies';

describe('Currencies Dataset & Integrity Tests', () => {
  it('contains over 150 global world currencies and territories', () => {
    expect(ALL_CURRENCIES.length).toBeGreaterThanOrEqual(150);
  });

  it('ensures every currency item contains all required metadata attributes', () => {
    ALL_CURRENCIES.forEach((c) => {
      expect(c.code).toMatch(/^[A-Z]{3}$/);
      expect(c.name).toBeTruthy();
      expect(c.country).toBeTruthy();
      expect(c.countryCode).toBeTruthy();
      expect(c.flag).toBeTruthy();
      expect(c.symbol).toBeTruthy();
      expect(c.region).toBeTruthy();
      expect(c.pppFactor).toBeGreaterThan(0);
      expect(c.minorUnits).toBeGreaterThanOrEqual(0);
    });
  });

  it('ensures all currency codes are unique without duplicates', () => {
    const codes = ALL_CURRENCIES.map((c) => c.code);
    const uniqueCodes = new Set(codes);
    expect(uniqueCodes.size).toBe(codes.length);
  });

  it('correctly maps all currencies in CURRENCY_MAP by code', () => {
    ALL_CURRENCIES.forEach((c) => {
      expect(CURRENCY_MAP[c.code]).toBeDefined();
      expect(CURRENCY_MAP[c.code].name).toBe(c.name);
    });
  });

  it('contains expected major popular currencies', () => {
    const popularCodes = POPULAR_CURRENCIES.map((c) => c.code);
    expect(popularCodes).toContain('USD');
    expect(popularCodes).toContain('EUR');
    expect(popularCodes).toContain('GBP');
    expect(popularCodes).toContain('INR');
    expect(popularCodes).toContain('JPY');
  });
});
