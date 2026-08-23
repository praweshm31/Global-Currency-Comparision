import { ExchangeRatesData } from '../types';
import { FALLBACK_RATES_USD } from '../data/fallbackRates';
import { ALL_CURRENCIES, CURRENCY_MAP } from '../data/currencies';

const CACHE_KEY = 'global_fx_rates_cache_v2';
const CACHE_EXPIRY_MS = 60 * 60 * 1000; // 1 hour

export async function fetchLiveRates(baseCurrency: string = 'USD'): Promise<ExchangeRatesData> {
  // Check local storage cache first
  try {
    const cached = localStorage.getItem(`${CACHE_KEY}_${baseCurrency}`);
    if (cached) {
      const parsed: ExchangeRatesData = JSON.parse(cached);
      if (Date.now() - parsed.timestamp < CACHE_EXPIRY_MS && parsed.rates && Object.keys(parsed.rates).length > 20) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Could not read rates cache:', e);
  }

  // Attempt Primary Free Open Exchange Rates API (open.er-api.com, no auth needed, fast)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(`https://open.er-api.com/v6/latest/${baseCurrency}`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.rates) {
        // Merge with all known currency codes to guarantee 100% coverage
        const mergedRates = normalizeRatesWithFallback(data.rates, baseCurrency);
        const result: ExchangeRatesData = {
          base: baseCurrency,
          rates: mergedRates,
          timestamp: Date.now(),
          lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          provider: 'Open Exchange Rates (Live)',
          isFallback: false,
        };
        try {
          localStorage.setItem(`${CACHE_KEY}_${baseCurrency}`, JSON.stringify(result));
        } catch {}
        return result;
      }
    }
  } catch (err) {
    console.warn('Primary rate fetch failed, trying secondary mirror...', err);
  }

  // Attempt Secondary API (api.exchangerate-api.com/v4)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.rates) {
        const mergedRates = normalizeRatesWithFallback(data.rates, baseCurrency);
        const result: ExchangeRatesData = {
          base: baseCurrency,
          rates: mergedRates,
          timestamp: Date.now(),
          lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          provider: 'ExchangeRate-API (Live Mirror)',
          isFallback: false,
        };
        try {
          localStorage.setItem(`${CACHE_KEY}_${baseCurrency}`, JSON.stringify(result));
        } catch {}
        return result;
      }
    }
  } catch (err) {
    console.warn('Secondary mirror rate fetch failed, using offline fallback baseline.', err);
  }

  // Guaranteed Full Coverage Offline Fallback
  return getBaselineRates(baseCurrency);
}

export function getBaselineRates(baseCurrency: string = 'USD'): ExchangeRatesData {
  const baseRateInUSD = FALLBACK_RATES_USD[baseCurrency] || 1.0;
  const rates: Record<string, number> = {};

  ALL_CURRENCIES.forEach((c) => {
    const rateInUSD = FALLBACK_RATES_USD[c.code] || 1.0;
    // Calculate cross rate relative to baseCurrency
    rates[c.code] = rateInUSD / baseRateInUSD;
  });

  return {
    base: baseCurrency,
    rates,
    timestamp: Date.now(),
    lastUpdated: 'Built-in Comprehensive Matrix (Offline Fallback)',
    provider: 'Standard ISO Baseline',
    isFallback: true,
  };
}

function normalizeRatesWithFallback(apiRates: Record<string, number>, baseCurrency: string): Record<string, number> {
  const baseRateInUSD = FALLBACK_RATES_USD[baseCurrency] || 1.0;
  const normalized: Record<string, number> = { ...apiRates };

  ALL_CURRENCIES.forEach((c) => {
    if (!normalized[c.code] || normalized[c.code] <= 0) {
      const rateInUSD = FALLBACK_RATES_USD[c.code] || 1.0;
      normalized[c.code] = rateInUSD / baseRateInUSD;
    }
  });

  return normalized;
}

export function convertAmount(
  amount: number,
  fromCode: string,
  toCode: string,
  rates: Record<string, number>,
  baseCurrency: string = 'USD'
): number {
  if (fromCode === toCode) return amount;
  if (!rates) return amount;

  const rateFrom = fromCode === baseCurrency ? 1 : rates[fromCode] || 1;
  const rateTo = toCode === baseCurrency ? 1 : rates[toCode] || 1;

  if (rateFrom === 0) return 0;
  // Convert from -> Base -> to
  const amountInBase = amount / rateFrom;
  return amountInBase * rateTo;
}

export function formatCurrencyValue(
  value: number,
  currencyCode: string,
  options?: { compact?: boolean; showSymbol?: boolean }
): string {
  const currency = CURRENCY_MAP[currencyCode];
  const minorUnits = currency ? currency.minorUnits : 2;
  const symbol = (currency && options?.showSymbol !== false) ? currency.symbol : '';

  if (isNaN(value) || !isFinite(value)) return `${symbol} 0.00`;

  if (options?.compact && Math.abs(value) >= 1_000_000) {
    const millions = value / 1_000_000;
    return `${symbol}${millions.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 })}M`;
  }

  if (options?.compact && Math.abs(value) >= 100_000) {
    const thousands = value / 1_000;
    return `${symbol}${thousands.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 1 })}k`;
  }

  const formattedNum = value.toLocaleString(undefined, {
    minimumFractionDigits: minorUnits,
    maximumFractionDigits: minorUnits,
  });

  return `${symbol}${symbol.length > 1 ? ' ' : ''}${formattedNum}`;
}

export function getPPPAffordabilityScore(
  amountInUSD: number,
  pppFactor: number
): {
  score: number; // 0 to 100 relative index (higher = heavier financial burden on local purchasing power)
  label: 'Very Affordable' | 'Affordable' | 'Moderate' | 'Costly' | 'Very Costly';
  color: string;
} {
  // PPP Factor relative to US:
  // pppFactor < 0.4: low local price level / lower average income -> imported USD goods feel much more expensive locally
  // pppFactor > 1.0: high local price level / high income -> imported goods feel more easily affordable
  const effectiveBurden = amountInUSD / Math.max(0.1, pppFactor);

  if (effectiveBurden < 25) {
    return { score: 15, label: 'Very Affordable', color: 'emerald' };
  } else if (effectiveBurden < 100) {
    return { score: 35, label: 'Affordable', color: 'teal' };
  } else if (effectiveBurden < 450) {
    return { score: 60, label: 'Moderate', color: 'amber' };
  } else if (effectiveBurden < 1200) {
    return { score: 80, label: 'Costly', color: 'orange' };
  } else {
    return { score: 95, label: 'Very Costly', color: 'rose' };
  }
}

// Generate realistic 7-point trend simulation for historical chart sparkline
export function generateTrendPoints(code: string, currentRate: number): number[] {
  // Use a pseudo-random seed based on currency code
  let seed = 0;
  for (let i = 0; i < code.length; i++) {
    seed += code.charCodeAt(i);
  }
  const variance = 0.02; // 2% typical weekly swing
  const points: number[] = [];
  
  for (let i = 6; i >= 0; i--) {
    const pseudoRandom = Math.sin(seed * (i + 1) * 3.14) * variance;
    const factor = 1 - (pseudoRandom * (i / 6));
    points.push(currentRate * factor);
  }
  points[6] = currentRate; // latest is accurate
  return points;
}
