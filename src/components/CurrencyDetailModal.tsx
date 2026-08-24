import React, { useState } from 'react';
import {
  X,
  ArrowRightLeft,
  Copy,
  Check,
  TrendingUp,
  Scale,
} from 'lucide-react';
import { Currency, ExchangeRatesData } from '../types';
import {
  convertAmount,
  formatCurrencyValue,
  generateTrendPoints,
} from '../services/exchangeRateService';

interface CurrencyDetailModalProps {
  currency: Currency | null;
  baseCurrency: Currency;
  onClose: () => void;
  ratesData: ExchangeRatesData | null;
  feePercentage: number;
}

export const CurrencyDetailModal: React.FC<CurrencyDetailModalProps> = ({
  currency,
  baseCurrency,
  onClose,
  ratesData,
}) => {
  const [localInput, setLocalInput] = useState<string>('100');
  const [copied, setCopied] = useState(false);

  if (!currency) return null;

  const rawRates = ratesData?.rates || {};
  const baseCode = ratesData?.base || 'USD';

  // 1 Base = X Target
  const rateDirect = convertAmount(1, baseCurrency.code, currency.code, rawRates, baseCode);
  // 1 Target = Y Base
  const rateReverse = convertAmount(1, currency.code, baseCurrency.code, rawRates, baseCode);

  // User reverse calculator calculation
  const customLocalAmount = parseFloat(localInput) || 0;
  const convertedBackToBase = convertAmount(
    customLocalAmount,
    currency.code,
    baseCurrency.code,
    rawRates,
    baseCode
  );

  // Trend points
  const trendPoints = generateTrendPoints(currency.code, rateDirect);
  const minTrend = Math.min(...trendPoints);
  const maxTrend = Math.max(...trendPoints);

  const handleCopySummary = () => {
    const text = `1 ${baseCurrency.code} = ${rateDirect.toFixed(4)} ${currency.code} (${currency.country})\n1 ${currency.code} = ${rateReverse.toFixed(4)} ${baseCurrency.code}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh] text-slate-800 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-white">
          <div className="flex items-center space-x-3">
            <span className="text-3xl" role="img" aria-label={currency.country}>
              {currency.flag}
            </span>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-slate-800">{currency.country}</h2>
                <span className="text-xs bg-blue-50 text-blue-700 font-mono font-bold px-2.5 py-0.5 rounded-full border border-blue-200">
                  {currency.code} ({currency.symbol})
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{currency.name} • {currency.region}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            aria-label="Close currency detail modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Rate Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase block">
                Direct Conversion Rate
              </span>
              <div className="text-lg font-bold font-mono text-slate-800 mt-1">
                1 {baseCurrency.code} ={' '}
                <span className="text-blue-600">
                  {rateDirect.toLocaleString(undefined, {
                    minimumFractionDigits: currency.minorUnits > 0 ? 2 : 0,
                    maximumFractionDigits: currency.minorUnits > 0 ? 4 : 2,
                  })}{' '}
                  {currency.code}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase block">
                Inverse Rate
              </span>
              <div className="text-lg font-bold font-mono text-slate-800 mt-1">
                1 {currency.code} ={' '}
                <span className="text-slate-900">
                  {rateReverse.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 6,
                  })}{' '}
                  {baseCurrency.code}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Bi-Directional Converter Tool */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center space-x-1.5">
              <ArrowRightLeft className="w-3.5 h-3.5 text-blue-600" />
              <span>Instant Two-Way Currency Converter</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Amount in {currency.code} ({currency.symbol})
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={localInput}
                    onChange={(e) => setLocalInput(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl pl-3 pr-16 py-2 text-slate-800 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="Enter amount"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-slate-100 border border-slate-200 rounded-md text-xs font-mono font-bold text-slate-600 shadow-2xs pointer-events-none select-none">
                    {currency.code}
                  </span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
                <span className="block text-[11px] text-slate-400 font-medium mb-0.5">
                  Equals in {baseCurrency.code} ({baseCurrency.country})
                </span>
                <div className="text-lg font-bold font-mono text-blue-600">
                  {formatCurrencyValue(convertedBackToBase, baseCurrency.code)}
                </div>
              </div>
            </div>
          </div>

          {/* 7-Day Rate History Preview */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
                <span>7-Day Exchange Rate Range</span>
              </h3>
              <div className="text-[11px] text-slate-500 font-mono">
                Low: {minTrend.toFixed(2)} | High: {maxTrend.toFixed(2)}
              </div>
            </div>

            {/* Visual Trend Bars */}
            <div className="grid grid-cols-7 gap-2 pt-2 items-end h-24">
              {trendPoints.map((val, idx) => {
                const heightPercent = Math.max(
                  15,
                  Math.min(100, ((val - minTrend) / (maxTrend - minTrend || 1)) * 80 + 20)
                );
                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <span className="text-[9px] text-slate-400 font-mono">
                      {val.toFixed(currency.minorUnits > 0 ? 1 : 0)}
                    </span>
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full bg-blue-200 hover:bg-blue-600 rounded-t transition"
                    />
                    <span className="text-[9px] text-slate-400">D-{6 - idx}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Purchasing Power Parity (PPP) Metrics */}
          <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center space-x-1.5">
                <Scale className="w-3.5 h-3.5 text-blue-600" />
                <span>Purchasing Power Parity Standard (PPP)</span>
              </h3>
              <span className="text-xs font-semibold px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full font-mono">
                {currency.pppFactor.toFixed(2)}x Benchmark
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Relative to the United States standard (1.0x), local price levels in{' '}
              <strong className="text-slate-800">{currency.country}</strong> are indexed at{' '}
              <strong className="text-blue-700">{currency.pppFactor.toFixed(2)}x</strong>.
              {currency.pppFactor < 0.5
                ? ' Goods and local labor cost significantly less in nominal terms, meaning standard imported foreign benchmark goods carry a higher relative local expenditure.'
                : currency.pppFactor > 1.1
                ? ' Local purchasing power is among the strongest globally, making standard international products readily accessible.'
                : ' Price levels reflect standard mid-to-high global consumer parity.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <button
            onClick={handleCopySummary}
            className="flex items-center space-x-2 px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-medium transition shadow-2xs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied Rates to Clipboard!' : 'Copy Rates Summary'}</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
