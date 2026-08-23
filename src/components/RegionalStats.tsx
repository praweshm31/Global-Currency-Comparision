import React, { useMemo } from 'react';
import { Award, ShieldAlert, BarChart3 } from 'lucide-react';
import { Currency, ExchangeRatesData } from '../types';
import { ALL_CURRENCIES } from '../data/currencies';
import { convertAmount, formatCurrencyValue } from '../services/exchangeRateService';

interface RegionalStatsProps {
  amount: number;
  baseCurrency: Currency;
  ratesData: ExchangeRatesData | null;
}

export const RegionalStats: React.FC<RegionalStatsProps> = ({
  amount,
  baseCurrency,
  ratesData,
}) => {
  const regionsList = ['Asia', 'Europe', 'North America', 'South America', 'Africa', 'Oceania', 'Middle East', 'Caribbean'] as const;

  const rawRates = ratesData?.rates || {};
  const baseCode = ratesData?.base || 'USD';

  // Compute regional breakdown
  const regionalMetrics = useMemo(() => {
    return regionsList.map((region) => {
      const regionCurrencies = ALL_CURRENCIES.filter((c) => c.region === region);
      const count = regionCurrencies.length;

      // Average PPP factor
      const avgPPP = regionCurrencies.reduce((sum, c) => sum + c.pppFactor, 0) / (count || 1);

      // Representative currency (e.g. EUR for Europe, INR/JPY for Asia, etc.)
      const sampleCurr = regionCurrencies[0];
      const sampleConverted = convertAmount(amount, baseCurrency.code, sampleCurr.code, rawRates, baseCode);

      return {
        region,
        count,
        avgPPP,
        sampleCurr,
        sampleConverted,
      };
    });
  }, [amount, baseCurrency.code, rawRates, baseCode]);

  // Top 5 Highest and Lowest Purchasing Power Countries for this item
  const { highestAffordability, lowestAffordability } = useMemo(() => {
    const sorted = [...ALL_CURRENCIES].sort((a, b) => b.pppFactor - a.pppFactor);
    return {
      highestAffordability: sorted.slice(0, 5),
      lowestAffordability: sorted.slice(-5).reverse(),
    };
  }, []);

  return (
    <div className="space-y-6 text-slate-800">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
            <BarChart3 className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-bold text-slate-800">Global Price & Purchasing Parity Analytics</h2>
        </div>
        <p className="text-xs text-slate-500">
          Comparing price value of <strong className="text-slate-800 font-mono">{formatCurrencyValue(amount, baseCurrency.code)}</strong> across {ALL_CURRENCIES.length} sovereign currencies and 8 global geographic regions.
        </p>
      </div>

      {/* Regional Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {regionalMetrics.map((rm) => (
          <div
            key={rm.region}
            className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:border-blue-400 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-slate-800">{rm.region}</span>
              <span className="text-[11px] font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-200">
                {rm.count} Currencies
              </span>
            </div>

            <div className="my-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Benchmark in {rm.sampleCurr.code}</span>
              <div className="text-base font-bold font-mono text-slate-900 mt-0.5 truncate">
                {formatCurrencyValue(rm.sampleConverted, rm.sampleCurr.code)}
              </div>
              <span className="text-[11px] text-slate-500 truncate block mt-0.5">
                {rm.sampleCurr.country}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
              <span className="text-slate-400">Avg Parity Index:</span>
              <span className="font-mono font-bold text-slate-700">{rm.avgPPP.toFixed(2)}x USD</span>
            </div>
          </div>
        ))}
      </div>

      {/* Two Column: Global Purchasing Power Extremes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Highest Purchasing Power Zones */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Award className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Highest Purchasing Power (Lowest Local Price Burden)
            </h3>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            In these high-income economies, this benchmark price represents a smaller fraction of average monthly disposable income.
          </p>

          <div className="space-y-2">
            {highestAffordability.map((curr, idx) => {
              const converted = convertAmount(amount, baseCurrency.code, curr.code, rawRates, baseCode);
              return (
                <div
                  key={curr.code}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <span className="text-xs font-bold text-slate-400 w-4">#{idx + 1}</span>
                    <span className="text-2xl">{curr.flag}</span>
                    <div className="min-w-0">
                      <p className="font-bold text-xs text-slate-800 truncate">{curr.country}</p>
                      <p className="text-[11px] text-slate-400">{curr.name} ({curr.code})</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-xs sm:text-sm text-slate-900">
                      {formatCurrencyValue(converted, curr.code)}
                    </p>
                    <span className="text-[10px] text-emerald-700 font-semibold">
                      Parity Factor: {curr.pppFactor.toFixed(2)}x
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Highest Relative Price Burden Zones */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-800">
              Developing Parity Zones (Higher Local Price Burden)
            </h3>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            In these developing markets, standard imported dollar benchmark prices require a significantly higher local labor equivalent.
          </p>

          <div className="space-y-2">
            {lowestAffordability.map((curr, idx) => {
              const converted = convertAmount(amount, baseCurrency.code, curr.code, rawRates, baseCode);
              return (
                <div
                  key={curr.code}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <span className="text-xs font-bold text-slate-400 w-4">#{idx + 1}</span>
                    <span className="text-2xl">{curr.flag}</span>
                    <div className="min-w-0">
                      <p className="font-bold text-xs text-slate-800 truncate">{curr.country}</p>
                      <p className="text-[11px] text-slate-400">{curr.name} ({curr.code})</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-xs sm:text-sm text-slate-900">
                      {formatCurrencyValue(converted, curr.code)}
                    </p>
                    <span className="text-[10px] text-rose-700 font-semibold">
                      Parity Factor: {curr.pppFactor.toFixed(2)}x
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
