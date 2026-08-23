import React from 'react';
import { RefreshCw, Activity, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { Currency, ExchangeRatesData } from '../types';
import { convertAmount, formatCurrencyValue } from '../services/exchangeRateService';

interface LiveMarketTickerProps {
  baseCurrency: Currency;
  ratesData: ExchangeRatesData | null;
  isLoading: boolean;
  onRefresh: () => void;
}

export const LiveMarketTicker: React.FC<LiveMarketTickerProps> = ({
  baseCurrency,
  ratesData,
  isLoading,
  onRefresh,
}) => {
  // Key foreign exchange benchmarks relative to base
  const benchmarkCodes = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD', 'AED', 'SGD', 'CNY'].filter(
    (code) => code !== baseCurrency.code
  );

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs text-slate-800 transition-all">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pb-3 border-b border-slate-100">
        {/* Left: Feed Status Badge & Metadata */}
        <div className="flex items-start sm:items-center space-x-3">
          <div className="flex items-center space-x-2 shrink-0 mt-0.5 sm:mt-0">
            <span className="relative flex h-3 w-3">
              {!ratesData?.isFallback && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span
                className={`relative inline-flex rounded-full h-3 w-3 ${
                  ratesData?.isFallback ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              ></span>
            </span>
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              {ratesData?.isFallback ? 'Offline Baseline Fallback' : 'Live Daily FX Rates'}
              {!ratesData?.isFallback && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 inline" />
              )}
            </span>
          </div>

          <div className="hidden sm:block h-4 w-px bg-slate-200"></div>

          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              Source:{' '}
              <span className="font-semibold text-slate-700">
                {ratesData?.provider || 'Global FX Market'}
              </span>
            </span>
            {ratesData?.date && (
              <>
                <span>•</span>
                <span>
                  Date: <span className="font-medium text-slate-700">{ratesData.date}</span>
                </span>
              </>
            )}
            {ratesData?.lastUpdated && (
              <>
                <span>•</span>
                <span>
                  Synced: <span className="font-medium text-slate-700">{ratesData.lastUpdated}</span>
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right: Force Sync Button & Auto-refresh reminder */}
        <div className="flex items-center justify-between sm:justify-end space-x-3 shrink-0">
          <span className="text-[11px] text-slate-400 hidden lg:inline">
            Auto-refreshes daily &amp; intra-day
          </span>
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition"
            title="Force fetch live exchange rates from financial servers right now"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Fetching Market...' : 'Sync Live Rates'}</span>
          </button>
        </div>
      </div>

      {/* Bottom Live Forex Quote Ticker */}
      {ratesData && (
        <div className="mt-3 flex items-center space-x-2 overflow-x-auto text-xs scrollbar-none py-0.5">
          <div className="flex items-center space-x-1 text-slate-400 font-medium shrink-0 mr-1 text-[11px]">
            <Activity className="w-3.5 h-3.5 text-blue-600" />
            <span className="font-semibold text-slate-600">1 {baseCurrency.code} =</span>
          </div>

          <div className="flex items-center space-x-2.5 flex-nowrap">
            {benchmarkCodes.slice(0, 6).map((code) => {
              const liveRate = convertAmount(1, baseCurrency.code, code, ratesData.rates, ratesData.base);
              return (
                <div
                  key={code}
                  className="flex items-center space-x-1 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs shrink-0 hover:bg-blue-50/50 hover:border-blue-200 transition"
                >
                  <span className="font-bold text-slate-700">{code}</span>
                  <span className="font-mono text-blue-700 font-semibold">
                    {liveRate < 0.01
                      ? liveRate.toFixed(4)
                      : liveRate < 100
                      ? liveRate.toFixed(2)
                      : Math.round(liveRate).toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
