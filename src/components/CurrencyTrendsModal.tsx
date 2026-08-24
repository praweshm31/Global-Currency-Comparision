import React, { useState, useMemo } from 'react';
import {
  X,
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  Calendar,
  Sparkles,
  Info,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Currency, ExchangeRatesData, TimeFrameOption } from '../types';
import { ALL_CURRENCIES, CURRENCY_MAP } from '../data/currencies';
import {
  convertAmount,
  formatCurrencyValue,
  getHistoricalRates,
} from '../services/exchangeRateService';

interface CurrencyTrendsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFromCurrency: Currency;
  initialToCurrency?: Currency;
  ratesData: ExchangeRatesData | null;
}

export const CurrencyTrendsModal: React.FC<CurrencyTrendsModalProps> = ({
  isOpen,
  onClose,
  initialFromCurrency,
  initialToCurrency,
  ratesData,
}) => {
  const [fromCode, setFromCode] = useState<string>(initialFromCurrency.code);
  const [toCode, setToCode] = useState<string>(
    initialToCurrency?.code || (initialFromCurrency.code === 'USD' ? 'EUR' : 'USD')
  );
  const [timeframe, setTimeframe] = useState<TimeFrameOption>('30D');
  const [isSelectorOpen, setIsSelectorOpen] = useState<'from' | 'to' | null>(null);
  const [currencySearch, setCurrencySearch] = useState('');

  // Current exchange rate for this pair
  const currentRate = useMemo(() => {
    if (!ratesData) return 1;
    return convertAmount(1, fromCode, toCode, ratesData.rates, ratesData.base);
  }, [ratesData, fromCode, toCode]);

  // Historical data series and analytics
  const { points, analytics } = useMemo(() => {
    return getHistoricalRates(fromCode, toCode, currentRate, timeframe);
  }, [fromCode, toCode, currentRate, timeframe]);

  const fromCurrency = CURRENCY_MAP[fromCode] || initialFromCurrency;
  const toCurrency = CURRENCY_MAP[toCode] || CURRENCY_MAP['EUR'] || initialFromCurrency;

  const handleSwap = () => {
    const temp = fromCode;
    setFromCode(toCode);
    setToCode(temp);
  };

  const filteredCurrencies = useMemo(() => {
    if (!currencySearch.trim()) return ALL_CURRENCIES.slice(0, 30);
    const q = currencySearch.toLowerCase();
    return ALL_CURRENCIES.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }, [currencySearch]);

  if (!isOpen) return null;

  const isPositive = analytics.pctChange >= 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div
        id="currency-trends-modal"
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600/10 text-blue-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                Historical Currency Trends &amp; Chart
              </h2>
              <p className="text-xs text-slate-500">
                Interactive volatility analysis, 30-day range &amp; conversion timing recommendations
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Pair Selector Bar */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              {/* From Selector */}
              <div className="relative flex-1 sm:flex-initial">
                <button
                  type="button"
                  onClick={() => {
                    setIsSelectorOpen(isSelectorOpen === 'from' ? null : 'from');
                    setCurrencySearch('');
                  }}
                  className="flex items-center space-x-2 px-3 py-2 bg-white border border-slate-300 rounded-lg shadow-xs hover:border-blue-400 text-sm font-semibold text-slate-700 w-full justify-between"
                >
                  <span className="flex items-center space-x-1.5">
                    <span>{fromCurrency.flag}</span>
                    <span>{fromCurrency.code}</span>
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {isSelectorOpen === 'from' && (
                  <div className="absolute left-0 mt-1 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-30">
                    <input
                      type="text"
                      placeholder="Search currency..."
                      value={currencySearch}
                      onChange={(e) => setCurrencySearch(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs mb-2 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                      autoFocus
                    />
                    <div className="max-h-48 overflow-y-auto space-y-0.5 text-xs">
                      {filteredCurrencies.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setFromCode(c.code);
                            setIsSelectorOpen(null);
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-1.5 hover:bg-blue-50 rounded-md text-left"
                        >
                          <span className="font-medium text-slate-700">
                            {c.flag} {c.code} - {c.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Swap Button */}
              <button
                type="button"
                onClick={handleSwap}
                className="p-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-slate-600 transition shadow-xs"
                title="Swap currency pair"
              >
                <ArrowRightLeft className="w-4 h-4" />
              </button>

              {/* To Selector */}
              <div className="relative flex-1 sm:flex-initial">
                <button
                  type="button"
                  onClick={() => {
                    setIsSelectorOpen(isSelectorOpen === 'to' ? null : 'to');
                    setCurrencySearch('');
                  }}
                  className="flex items-center space-x-2 px-3 py-2 bg-white border border-slate-300 rounded-lg shadow-xs hover:border-blue-400 text-sm font-semibold text-slate-700 w-full justify-between"
                >
                  <span className="flex items-center space-x-1.5">
                    <span>{toCurrency.flag}</span>
                    <span>{toCurrency.code}</span>
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {isSelectorOpen === 'to' && (
                  <div className="absolute right-0 sm:left-0 mt-1 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-30">
                    <input
                      type="text"
                      placeholder="Search currency..."
                      value={currencySearch}
                      onChange={(e) => setCurrencySearch(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs mb-2 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                      autoFocus
                    />
                    <div className="max-h-48 overflow-y-auto space-y-0.5 text-xs">
                      {filteredCurrencies.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setToCode(c.code);
                            setIsSelectorOpen(null);
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-1.5 hover:bg-blue-50 rounded-md text-left"
                        >
                          <span className="font-medium text-slate-700">
                            {c.flag} {c.code} - {c.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Timeframe selector pills */}
            <div className="flex items-center bg-slate-200/80 p-1 rounded-lg self-end sm:self-auto">
              {(['7D', '30D', '90D', '1Y'] as TimeFrameOption[]).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                    timeframe === tf
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* Rate Highlights Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                Live Rate
              </span>
              <div className="text-lg font-bold text-slate-800 font-mono mt-0.5">
                {currentRate < 0.01 ? currentRate.toFixed(6) : currentRate.toFixed(4)}
              </div>
              <span className="text-[11px] text-slate-500">
                1 {fromCode} = {toCode}
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                {timeframe} Change
              </span>
              <div
                className={`text-lg font-bold font-mono mt-0.5 flex items-center space-x-1 ${
                  isPositive ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                <span>
                  {isPositive ? '+' : ''}
                  {analytics.pctChange.toFixed(2)}%
                </span>
              </div>
              <span className="text-[11px] text-slate-500">Period net drift</span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                {timeframe} Low
              </span>
              <div className="text-lg font-bold text-slate-700 font-mono mt-0.5">
                {analytics.minRate < 0.01 ? analytics.minRate.toFixed(6) : analytics.minRate.toFixed(4)}
              </div>
              <span className="text-[11px] text-slate-500">Floor level</span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                {timeframe} High
              </span>
              <div className="text-lg font-bold text-slate-700 font-mono mt-0.5">
                {analytics.maxRate < 0.01 ? analytics.maxRate.toFixed(6) : analytics.maxRate.toFixed(4)}
              </div>
              <span className="text-[11px] text-slate-500">Ceiling level</span>
            </div>
          </div>

          {/* Interactive Chart Container */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between mb-3 text-xs">
              <div className="font-semibold text-slate-700 flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                <span>
                  {fromCode} to {toCode} Exchange Rate History ({timeframe})
                </span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                Avg: {analytics.avgRate.toFixed(4)}
              </div>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={points}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="rateGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="formattedDate"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    tickLine={false}
                    axisLine={{ stroke: '#e2e8f0' }}
                  />
                  <YAxis
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    tickLine={false}
                    axisLine={{ stroke: '#e2e8f0' }}
                    tickFormatter={(v) => (v < 0.1 ? v.toFixed(4) : v.toFixed(2))}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-2.5 rounded-lg shadow-xl text-xs space-y-1">
                            <div className="text-slate-400">{data.date}</div>
                            <div className="font-bold text-blue-300 font-mono text-sm">
                              1 {fromCode} = {data.rate} {toCode}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine
                    y={analytics.avgRate}
                    stroke="#94a3b8"
                    strokeDasharray="3 3"
                    label={{
                      value: 'Avg',
                      fill: '#94a3b8',
                      fontSize: 10,
                      position: 'right',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="rate"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#rateGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Smart Recommendation Banner */}
          <div
            className={`p-3.5 rounded-xl border flex items-start space-x-3 text-xs ${
              analytics.recommendation === 'STRONG_BUY' || analytics.recommendation === 'BUY'
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                : analytics.recommendation === 'WAIT'
                ? 'bg-amber-50/80 border-amber-200 text-amber-900'
                : 'bg-blue-50/80 border-blue-200 text-blue-900'
            }`}
          >
            <Sparkles className="w-4 h-4 mt-0.5 shrink-0 text-blue-600" />
            <div>
              <span className="font-bold block mb-0.5">
                Market Timing Insight: {analytics.recommendation.replace('_', ' ')}
              </span>
              <p className="opacity-90">{analytics.recommendationText}</p>
            </div>
          </div>

          {/* Quick Denomination Conversion Table */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <h4 className="text-xs font-bold text-slate-700 mb-2">
              Common Denomination Quick Reference
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {[1, 10, 50, 100, 500, 1000, 2500, 5000].map((amt) => {
                const converted = amt * currentRate;
                return (
                  <div
                    key={amt}
                    className="p-2 bg-white border border-slate-200 rounded-lg flex items-center justify-between"
                  >
                    <span className="font-semibold text-slate-600">
                      {formatCurrencyValue(amt, fromCode, { showSymbol: true })}
                    </span>
                    <span className="font-mono font-bold text-blue-700">
                      {formatCurrencyValue(converted, toCode, { showSymbol: true })}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500">
          <span className="flex items-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Anchored to real-time global FX daily baseline</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-lg transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
