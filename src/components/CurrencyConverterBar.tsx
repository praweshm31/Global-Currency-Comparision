import React from 'react';
import {
  ChevronDown,
  Scale,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { Currency, ProductPreset, ExchangeRatesData } from '../types';
import { convertAmount, formatCurrencyValue } from '../services/exchangeRateService';

interface CurrencyConverterBarProps {
  amount: number;
  setAmount: (val: number) => void;
  baseCurrency: Currency;
  onOpenBaseSelector: () => void;
  selectedPreset: ProductPreset | null;
  onSelectPreset: (preset: ProductPreset | null) => void;
  presets: ProductPreset[];
  showPPP: boolean;
  setShowPPP: (val: boolean) => void;
  ratesData: ExchangeRatesData | null;
  feePercentage: number;
  onOpenTrends?: () => void;
}

export const CurrencyConverterBar: React.FC<CurrencyConverterBarProps> = ({
  amount,
  setAmount,
  baseCurrency,
  onOpenBaseSelector,
  selectedPreset,
  onSelectPreset,
  presets,
  showPPP,
  setShowPPP,
  ratesData,
  feePercentage,
  onOpenTrends,
}) => {
  // Quick multipliers
  const handleMultiplier = (factor: number) => {
    setAmount(Math.max(1, Math.round(amount * factor * 100) / 100));
    onSelectPreset(null);
  };

  const handleSetDirect = (val: number) => {
    setAmount(val);
    onSelectPreset(null);
  };

  // Preview major key currencies
  const keyMajorCodes = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD', 'CNY'].filter(
    (c) => c !== baseCurrency.code
  );

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs text-slate-900">
      {/* Top Presets Carousel */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <ShoppingBag className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              International Product Benchmarks
            </span>
          </div>
          <span className="text-[11px] text-slate-400">
            Compare standard retail & tech prices globally
          </span>
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => onSelectPreset(null)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
              selectedPreset === null
                ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            Custom Amount
          </button>
          {presets.map((preset) => {
            const isSelected = selectedPreset?.id === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => {
                  onSelectPreset(preset);
                  if (ratesData) {
                    // Convert preset USD price to current base currency
                    const convertedPreset = convertAmount(
                      preset.defaultPriceUSD,
                      'USD',
                      baseCurrency.code,
                      ratesData.rates,
                      ratesData.base
                    );
                    setAmount(Math.round(convertedPreset * 100) / 100);
                  } else {
                    setAmount(preset.defaultPriceUSD);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition border flex items-center space-x-1.5 ${
                  isSelected
                    ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{preset.name}</span>
                <span className={`text-[11px] font-mono ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                  (${preset.defaultPriceUSD})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Input Control Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Amount Input */}
        <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-xl p-3.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 transition">
          <label className="block text-[11px] font-semibold text-slate-400 mb-1 flex items-center justify-between">
            <span>PRICE / AMOUNT TO COMPARE</span>
            {selectedPreset && (
              <span className="text-blue-600 font-semibold truncate max-w-[200px]">
                Preset: {selectedPreset.name}
              </span>
            )}
          </label>
          <div className="flex items-center space-x-3">
            <span className="text-2xl font-bold text-blue-600 font-mono">
              {baseCurrency.symbol}
            </span>
            <input
              type="number"
              min="0.01"
              step="any"
              value={amount === 0 ? '' : amount}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setAmount(isNaN(val) ? 0 : val);
                onSelectPreset(null);
              }}
              placeholder="Enter amount (e.g. 999)"
              className="w-full bg-transparent text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight focus:outline-none font-mono"
            />
          </div>
        </div>

        {/* Base Currency Selector Button */}
        <div className="lg:col-span-4">
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">
            BASE CURRENCY ({baseCurrency.country})
          </label>
          <button
            onClick={onOpenBaseSelector}
            className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded-xl transition text-left group shadow-xs"
          >
            <div className="flex items-center space-x-3 min-w-0">
              <span className="text-2xl shrink-0">{baseCurrency.flag}</span>
              <div className="min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-800 text-base group-hover:text-blue-600 transition">
                    {baseCurrency.code}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    ({baseCurrency.symbol})
                  </span>
                </div>
                <p className="text-xs text-slate-500 truncate">{baseCurrency.country} • {baseCurrency.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-1 text-slate-400 group-hover:text-slate-700 shrink-0 ml-2">
              <span className="text-xs font-semibold hidden sm:inline">Change</span>
              <ChevronDown className="w-4 h-4" />
            </div>
          </button>
        </div>

        {/* View Mode & PPP Toggle */}
        <div className="lg:col-span-2 flex flex-col justify-center space-y-2">
          <label className="block text-[11px] font-semibold text-slate-400">
            METRIC MODE
          </label>
          <button
            onClick={() => setShowPPP(!showPPP)}
            className={`w-full flex items-center justify-center space-x-2 py-3 px-3 rounded-xl border text-xs font-bold transition shadow-xs ${
              showPPP
                ? 'bg-blue-50 border-blue-300 text-blue-700'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
            title="Purchasing Power Parity comparison index"
          >
            <Scale className="w-4 h-4 text-blue-600" />
            <span>{showPPP ? 'PPP Parity Mode' : 'Nominal FX Mode'}</span>
          </button>
        </div>
      </div>

      {/* Quick Amount Buttons & Key Currency Strip */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        {/* Quick Amount Tags */}
        <div className="flex items-center space-x-1.5 flex-wrap">
          <span className="text-[11px] text-slate-400 font-medium mr-1">Quick Adjust:</span>
          <button
            onClick={() => handleMultiplier(0.5)}
            className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-mono transition border border-slate-200"
          >
            ½x
          </button>
          <button
            onClick={() => handleMultiplier(1.1)}
            className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-mono transition border border-slate-200"
          >
            +10%
          </button>
          <button
            onClick={() => handleMultiplier(2)}
            className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-mono transition border border-slate-200"
          >
            2x
          </button>
          <button
            onClick={() => handleSetDirect(100)}
            className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-mono transition border border-slate-200"
          >
            100
          </button>
          <button
            onClick={() => handleSetDirect(500)}
            className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-mono transition border border-slate-200"
          >
            500
          </button>
          <button
            onClick={() => handleSetDirect(1000)}
            className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-mono transition border border-slate-200"
          >
            1,000
          </button>
        </div>

        {/* Global Key Currency Snapshot Pills */}
        {ratesData && (
          <div className="flex items-center space-x-2 overflow-x-auto text-xs scrollbar-none">
            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">Top Benchmarks:</span>
            {keyMajorCodes.slice(0, 4).map((code) => {
              const converted = convertAmount(
                amount * (1 + feePercentage / 100),
                baseCurrency.code,
                code,
                ratesData.rates,
                ratesData.base
              );
              return (
                <div
                  key={code}
                  className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg flex items-center space-x-1.5 shrink-0"
                >
                  <span className="font-bold text-slate-700">{code}:</span>
                  <span className="text-blue-600 font-mono font-semibold">
                    {formatCurrencyValue(converted, code, { compact: true })}
                  </span>
                </div>
              );
            })}
            {onOpenTrends && (
              <button
                type="button"
                onClick={onOpenTrends}
                className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg text-blue-700 font-semibold flex items-center space-x-1 shrink-0 transition"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>30D Trends</span>
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
