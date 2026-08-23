import React, { useState, useMemo } from 'react';
import { Search, X, Check, Globe } from 'lucide-react';
import { Currency } from '../types';
import { ALL_CURRENCIES } from '../data/currencies';

interface CurrencySelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCurrency: Currency;
  onSelect: (currency: Currency) => void;
  title?: string;
}

export const CurrencySelectModal: React.FC<CurrencySelectModalProps> = ({
  isOpen,
  onClose,
  selectedCurrency,
  onSelect,
  title = 'Select Base Currency',
}) => {
  const [search, setSearch] = useState('');
  const [activeRegion, setActiveRegion] = useState<string>('All');

  const regions = ['All', 'Popular', 'Asia', 'Europe', 'North America', 'South America', 'Africa', 'Oceania', 'Middle East', 'Caribbean'];

  const filteredCurrencies = useMemo(() => {
    return ALL_CURRENCIES.filter((c) => {
      const matchesSearch =
        c.code.toLowerCase().includes(search.toLowerCase()) ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.country.toLowerCase().includes(search.toLowerCase()) ||
        c.symbol.toLowerCase().includes(search.toLowerCase());

      if (!matchesSearch) return false;

      if (activeRegion === 'All') return true;
      if (activeRegion === 'Popular') return Boolean(c.popular);
      return c.region === activeRegion;
    });
  }, [search, activeRegion]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col max-h-[85vh] text-slate-800 animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
      >
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <Globe className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-800">{title}</h2>
            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full border border-slate-200 font-medium">
              {ALL_CURRENCIES.length} Available
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            aria-label="Close currency picker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by country, currency name, code (e.g. USD, EUR, INR, Japan, Rupee)..."
              className="w-full bg-slate-100 border-none rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              autoFocus
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Region Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pt-3 pb-1 scrollbar-none">
            {regions.map((reg) => (
              <button
                key={reg}
                onClick={() => setActiveRegion(reg)}
                className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                  activeRegion === reg
                    ? 'bg-blue-600 text-white shadow-xs font-semibold'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>

        {/* Currency List */}
        <div className="overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[50vh]">
          {filteredCurrencies.map((c) => {
            const isSelected = selectedCurrency.code === c.code;
            return (
              <button
                key={c.code}
                onClick={() => {
                  onSelect(c);
                  onClose();
                }}
                className={`flex items-center justify-between p-3 rounded-xl border text-left transition ${
                  isSelected
                    ? 'bg-blue-50/70 border-blue-400 ring-1 ring-blue-400'
                    : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-slate-300 shadow-2xs'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <span className="text-2xl shrink-0" role="img" aria-label={c.country}>
                    {c.flag}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center space-x-1.5">
                      <span className="font-bold text-slate-800 text-sm">{c.code}</span>
                      <span className="text-xs text-blue-600 font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                        {c.symbol}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 truncate font-medium">{c.country}</p>
                    <p className="text-[11px] text-slate-400 truncate">{c.name}</p>
                  </div>
                </div>
                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0 ml-2">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                )}
              </button>
            );
          })}
          {filteredCurrencies.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-400">
              <Globe className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-medium text-slate-700">No currencies matched &quot;{search}&quot;</p>
              <p className="text-xs text-slate-400 mt-1">Try searching by country or standard 3-letter currency code.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-slate-100 bg-slate-50 text-right flex items-center justify-between text-xs text-slate-500">
          <span>Showing {filteredCurrencies.length} currencies</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg font-medium transition shadow-2xs"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
