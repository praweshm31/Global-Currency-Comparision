import React, { useState, useMemo } from 'react';
import {
  Search,
  ArrowUpDown,
  Star,
  Copy,
  Check,
  LayoutGrid,
  List,
  Eye,
  TrendingUp,
} from 'lucide-react';
import { Currency, ExchangeRatesData, SortField, SortOrder } from '../types';
import { ALL_CURRENCIES } from '../data/currencies';
import {
  convertAmount,
  formatCurrencyValue,
  getPPPAffordabilityScore,
} from '../services/exchangeRateService';
import { CurrencySparkline } from './CurrencySparkline';

interface PriceComparisonTableProps {
  amount: number;
  baseCurrency: Currency;
  ratesData: ExchangeRatesData | null;
  feePercentage: number;
  showPPP: boolean;
  onSelectCurrencyDetail: (curr: Currency) => void;
  onOpenTrends?: (curr: Currency) => void;
  favorites: string[];
  onToggleFavorite: (code: string) => void;
}

export const PriceComparisonTable: React.FC<PriceComparisonTableProps> = ({
  amount,
  baseCurrency,
  ratesData,
  feePercentage,
  showPPP,
  onSelectCurrencyDetail,
  onOpenTrends,
  favorites,
  onToggleFavorite,
}) => {
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [filterType, setFilterType] = useState<'all' | 'favorites' | 'g20' | 'popular'>('all');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [sortField, setSortField] = useState<SortField>('price');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const regions = [
    'All',
    'Asia',
    'Europe',
    'North America',
    'South America',
    'Africa',
    'Oceania',
    'Middle East',
    'Caribbean',
  ];

  const G20_CODES = new Set([
    'USD', 'EUR', 'JPY', 'GBP', 'INR', 'CNY', 'CAD', 'AUD', 'BRL', 'MXN',
    'KRW', 'IDR', 'SAR', 'TRY', 'ZAR', 'RUB', 'CHF', 'SGD', 'SEK', 'PLN'
  ]);

  // Copy helper
  const handleCopy = (text: string, code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Convert USD price equivalent for global baseline comparisons
  const basePriceInUSD = useMemo(() => {
    if (!ratesData) return amount;
    return convertAmount(amount, baseCurrency.code, 'USD', ratesData.rates, ratesData.base);
  }, [amount, baseCurrency.code, ratesData]);

  // Process and sort all currencies
  const processedCurrencies = useMemo(() => {
    const rawRates = ratesData?.rates || {};
    const baseCode = ratesData?.base || 'USD';

    let list = ALL_CURRENCIES.map((curr) => {
      // Nominal converted price
      const convertedNominal = convertAmount(
        amount * (1 + feePercentage / 100),
        baseCurrency.code,
        curr.code,
        rawRates,
        baseCode
      );

      // Exchange rate against base (1 Base = X Curr)
      const directRate = convertAmount(1, baseCurrency.code, curr.code, rawRates, baseCode);

      // PPP Affordability
      const pppAffordability = getPPPAffordabilityScore(basePriceInUSD, curr.pppFactor);

      // PPP Normalized equivalent price
      const pppEquivalent = convertedNominal / Math.max(0.1, curr.pppFactor);

      const isFav = favorites.includes(curr.code);
      const isBase = curr.code === baseCurrency.code;

      return {
        ...curr,
        convertedNominal,
        directRate,
        pppAffordability,
        pppEquivalent,
        isFav,
        isBase,
      };
    });

    // Apply Search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.code.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          c.country.toLowerCase().includes(q) ||
          c.symbol.toLowerCase().includes(q)
      );
    }

    // Apply Region Filter
    if (selectedRegion !== 'All') {
      list = list.filter((c) => c.region === selectedRegion);
    }

    // Apply Filter Preset
    if (filterType === 'favorites') {
      list = list.filter((c) => c.isFav);
    } else if (filterType === 'g20') {
      list = list.filter((c) => G20_CODES.has(c.code));
    } else if (filterType === 'popular') {
      list = list.filter((c) => c.popular);
    }

    // Sorting
    list.sort((a, b) => {
      if (a.isFav !== b.isFav && filterType === 'all' && favorites.length > 0) {
        return a.isFav ? -1 : 1;
      }

      let comparison = 0;
      if (sortField === 'price') {
        const valA = showPPP ? a.pppEquivalent : a.convertedNominal;
        const valB = showPPP ? b.pppEquivalent : b.convertedNominal;
        comparison = valA - valB;
      } else if (sortField === 'country') {
        comparison = a.country.localeCompare(b.country);
      } else if (sortField === 'code') {
        comparison = a.code.localeCompare(b.code);
      } else if (sortField === 'ppp') {
        comparison = a.pppFactor - b.pppFactor;
      } else if (sortField === 'rate') {
        comparison = a.directRate - b.directRate;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return list;
  }, [
    amount,
    baseCurrency.code,
    ratesData,
    feePercentage,
    search,
    selectedRegion,
    filterType,
    sortField,
    sortOrder,
    favorites,
    showPPP,
    basePriceInUSD,
  ]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden text-slate-800">
      {/* Top Filter Bar */}
      <div className="p-4 border-b border-slate-100 bg-white flex flex-col gap-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 160+ countries or currencies..."
              className="w-full bg-slate-100 border-none rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-700"
              >
                Clear
              </button>
            )}
          </div>

          {/* Preset Pill Filters & View Switcher */}
          <div className="flex items-center space-x-2 justify-between md:justify-end flex-wrap gap-y-2">
            <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  filterType === 'all'
                    ? 'bg-white text-blue-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                All ({ALL_CURRENCIES.length})
              </button>
              <button
                onClick={() => setFilterType('favorites')}
                className={`px-3 py-1 rounded-lg font-semibold flex items-center space-x-1 transition ${
                  filterType === 'favorites'
                    ? 'bg-amber-400 text-slate-900 font-bold shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Star className="w-3 h-3" />
                <span>Favorites ({favorites.length})</span>
              </button>
              <button
                onClick={() => setFilterType('g20')}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  filterType === 'g20'
                    ? 'bg-white text-blue-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                G20 Major
              </button>
              <button
                onClick={() => setFilterType('popular')}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  filterType === 'popular'
                    ? 'bg-white text-blue-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Popular
              </button>
            </div>

            {/* View Grid/Table switch */}
            <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition ${
                  viewMode === 'table' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Table List View"
                aria-label="Table List View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition ${
                  viewMode === 'grid' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Card Grid View"
                aria-label="Card Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Region Filter Strip */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          <span className="text-slate-400 text-[11px] font-semibold mr-1 uppercase">Region:</span>
          {regions.map((reg) => (
            <button
              key={reg}
              onClick={() => setSelectedRegion(reg)}
              className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition ${
                selectedRegion === reg
                  ? 'bg-blue-50 text-blue-700 border border-blue-200 font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-transparent'
              }`}
            >
              {reg}
            </button>
          ))}
        </div>
      </div>

      {/* Comparison Results Summary Bar */}
      <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center space-x-2">
          <span>
            Comparing <strong className="text-slate-800 font-mono">{formatCurrencyValue(amount, baseCurrency.code)}</strong> across{' '}
            <strong className="text-blue-600">{processedCurrencies.length}</strong> currencies
          </span>
          {feePercentage > 0 && (
            <span className="text-amber-800 bg-amber-100 px-2 py-0.5 rounded text-[10px] font-semibold border border-amber-200">
              +{feePercentage}% FX Fee applied
            </span>
          )}
        </div>
        <span className="hidden sm:inline text-slate-400 text-[11px]">
          Click any row to open full currency deep-dive & converter
        </span>
      </div>

      {/* TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-400 uppercase tracking-wider text-[10px] font-bold border-b border-slate-100">
              <tr>
                <th className="py-3 px-3 w-10 text-center">★</th>
                <th
                  onClick={() => handleSort('country')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-800 transition"
                >
                  <div className="flex items-center space-x-1">
                    <span>Country & Currency</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('code')}
                  className="py-3 px-3 cursor-pointer hover:text-slate-800 transition"
                >
                  <div className="flex items-center space-x-1">
                    <span>Code</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('price')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-800 transition text-right"
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>{showPPP ? 'PPP Equivalent Price' : 'Converted Local Price'}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('rate')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-800 transition text-right hidden md:table-cell"
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>Rate per {baseCurrency.code}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('ppp')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-800 transition hidden lg:table-cell"
                >
                  <div className="flex items-center space-x-1">
                    <span>Purchasing Parity (PPP)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4 text-center hidden sm:table-cell">7D Trend</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {processedCurrencies.map((curr) => {
                const formattedPrice = formatCurrencyValue(curr.convertedNominal, curr.code);
                const isBase = curr.code === baseCurrency.code;

                return (
                  <tr
                    key={curr.code}
                    onClick={() => onSelectCurrencyDetail(curr)}
                    className={`hover:bg-slate-50 transition-colors cursor-pointer group ${
                      isBase ? 'bg-blue-50/50' : ''
                    }`}
                  >
                    {/* Favorite Star */}
                    <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onToggleFavorite(curr.code)}
                        className={`p-1 rounded-md transition ${
                          curr.isFav
                            ? 'text-amber-500 hover:text-amber-600'
                            : 'text-slate-300 hover:text-slate-400 group-hover:text-slate-400'
                        }`}
                        title={curr.isFav ? 'Remove from favorites' : 'Pin to favorites'}
                      >
                        <Star className={`w-4 h-4 ${curr.isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                      </button>
                    </td>

                    {/* Country & Region */}
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <span className="text-xl shrink-0" role="img" aria-label={curr.country}>
                          {curr.flag}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center space-x-1.5">
                            <span className="font-semibold text-slate-800 truncate group-hover:text-blue-600 transition">
                              {curr.country}
                            </span>
                            {isBase && (
                              <span className="text-[10px] uppercase font-bold bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded">
                                Base
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 block">{curr.region} • {curr.name}</span>
                        </div>
                      </div>
                    </td>

                    {/* Currency Code & Symbol */}
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-700 font-mono flex items-center space-x-1.5">
                        <span>{curr.code}</span>
                        <span className="text-xs text-blue-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                          {curr.symbol}
                        </span>
                      </div>
                    </td>

                    {/* Converted Local Price */}
                    <td className="py-3 px-4 text-right">
                      <div className="font-mono font-bold text-slate-900 text-sm sm:text-base group-hover:text-blue-600 transition">
                        {formattedPrice}
                      </div>
                      {showPPP && (
                        <div className="text-[11px] text-blue-600 font-mono">
                          PPP: {formatCurrencyValue(curr.pppEquivalent, curr.code, { compact: true })}
                        </div>
                      )}
                    </td>

                    {/* Direct Rate */}
                    <td className="py-3 px-4 text-right hidden md:table-cell font-mono text-xs text-slate-600">
                      1 {baseCurrency.code} ={' '}
                      <span className="font-semibold text-slate-800">
                        {curr.directRate.toLocaleString(undefined, {
                          minimumFractionDigits: curr.minorUnits > 0 ? 2 : 0,
                          maximumFractionDigits: curr.minorUnits > 0 ? 4 : 2,
                        })}{' '}
                        {curr.code}
                      </span>
                    </td>

                    {/* PPP Affordability Gauge */}
                    <td className="py-3 px-4 hidden lg:table-cell">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                            curr.pppAffordability.color === 'emerald'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : curr.pppAffordability.color === 'teal'
                              ? 'bg-teal-50 text-teal-700 border-teal-200'
                              : curr.pppAffordability.color === 'amber'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : curr.pppAffordability.color === 'orange'
                              ? 'bg-orange-50 text-orange-700 border-orange-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {curr.pppAffordability.label}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          ({curr.pppFactor.toFixed(2)}x)
                        </span>
                      </div>
                    </td>

                    {/* Sparkline Trend */}
                    <td
                      className="py-3 px-4 text-center hidden sm:table-cell cursor-pointer hover:bg-blue-50/50 transition rounded-lg"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onOpenTrends) onOpenTrends(curr);
                      }}
                      title={`Click to view 30-day interactive rate chart for ${baseCurrency.code}/${curr.code}`}
                    >
                      <div className="flex justify-center items-center space-x-1">
                        <CurrencySparkline code={curr.code} rate={curr.directRate} />
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end space-x-1">
                        {onOpenTrends && (
                          <button
                            onClick={() => onOpenTrends(curr)}
                            className="p-1.5 text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                            title="View 30-day chart & historical trend"
                            aria-label={`View trend chart for ${curr.code}`}
                          >
                            <TrendingUp className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={(e) => handleCopy(formattedPrice, curr.code, e)}
                          className="p-1.5 text-slate-400 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                          title="Copy formatted price"
                          aria-label={`Copy price in ${curr.code}`}
                        >
                          {copiedCode === curr.code ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => onSelectCurrencyDetail(curr)}
                          className="p-1.5 text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                          title="View currency breakdown"
                          aria-label={`View details for ${curr.code}`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* CARD GRID VIEW */}
      {viewMode === 'grid' && (
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {processedCurrencies.map((curr) => {
            const formattedPrice = formatCurrencyValue(curr.convertedNominal, curr.code);
            const isBase = curr.code === baseCurrency.code;

            return (
              <div
                key={curr.code}
                onClick={() => onSelectCurrencyDetail(curr)}
                className={`bg-white border rounded-2xl p-4 cursor-pointer hover:border-blue-400 transition-all flex flex-col justify-between group shadow-xs hover:shadow-md ${
                  isBase ? 'border-blue-500 bg-blue-50/20' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <span className="text-2xl shrink-0" role="img" aria-label={curr.country}>
                        {curr.flag}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition truncate">
                            {curr.country}
                          </span>
                          {isBase && (
                            <span className="text-[9px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded">
                              BASE
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 truncate block">
                          {curr.name} ({curr.code})
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(curr.code);
                      }}
                      className="text-slate-300 hover:text-amber-400 p-1"
                    >
                      <Star className={`w-4 h-4 ${curr.isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                  </div>

                  {/* Price */}
                  <div className="my-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-semibold text-slate-400 block uppercase">
                      Converted Price
                    </span>
                    <div className="text-xl font-bold font-mono text-slate-900 tracking-tight flex items-center justify-between mt-0.5">
                      <span className="truncate">{formattedPrice}</span>
                      <button
                        onClick={(e) => handleCopy(formattedPrice, curr.code, e)}
                        className="p-1 text-slate-400 hover:text-slate-700"
                        title="Copy"
                      >
                        {copiedCode === curr.code ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <div className="font-mono flex items-center space-x-1.5">
                    <span>1 {baseCurrency.code} = {curr.directRate.toFixed(curr.minorUnits > 0 ? 2 : 0)} {curr.code}</span>
                    {onOpenTrends && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenTrends(curr);
                        }}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="View 30-day rate chart"
                      >
                        <TrendingUp className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                      curr.pppAffordability.color === 'emerald'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : curr.pppAffordability.color === 'teal'
                        ? 'bg-teal-50 text-teal-700 border-teal-200'
                        : curr.pppAffordability.color === 'amber'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {curr.pppAffordability.label}
                  </span>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Empty Search Fallback */}
      {processedCurrencies.length === 0 && (
        <div className="py-16 text-center text-slate-500">
          <p className="text-base font-semibold text-slate-800">No currencies match your filter</p>
          <p className="text-xs text-slate-400 mt-1">Try resetting the search query or selecting &quot;All&quot; regions.</p>
          <button
            onClick={() => {
              setSearch('');
              setSelectedRegion('All');
              setFilterType('all');
            }}
            className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Bottom Sticky Counter */}
      <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
        <span>Showing <strong>{processedCurrencies.length}</strong> of {ALL_CURRENCIES.length} global currencies</span>
        <div className="flex items-center space-x-2">
          <span className="text-[11px] text-slate-400">100% Client-Side Live Conversion</span>
        </div>
      </div>
    </div>
  );
};
