import React from 'react';
import { Globe, RefreshCw, Layers, Sparkles, SlidersHorizontal, Download, Plane, TrendingUp } from 'lucide-react';
import { Currency, ExchangeRatesData } from '../types';

interface HeaderProps {
  ratesData: ExchangeRatesData | null;
  isLoading: boolean;
  onRefresh: () => void;
  baseCurrency: Currency;
  onSelectBaseCurrency: () => void;
  onOpenExport: () => void;
  onOpenFeeSettings: () => void;
  onOpenTrends: () => void;
  activeTab: 'matrix' | 'cart' | 'travel' | 'regional';
  setActiveTab: (tab: 'matrix' | 'cart' | 'travel' | 'regional') => void;
  feePercentage: number;
  totalCurrenciesCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  ratesData,
  isLoading,
  onRefresh,
  baseCurrency,
  onSelectBaseCurrency,
  onOpenExport,
  onOpenFeeSettings,
  onOpenTrends,
  activeTab,
  setActiveTab,
  feePercentage,
  totalCurrenciesCount,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 text-slate-800 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-2.5 md:py-0 md:h-16 gap-3">
          {/* Logo and Brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-xs">
                <Globe className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-lg font-bold tracking-tight text-slate-800">
                    Globex<span className="text-blue-600">Rate</span>
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full">
                    {totalCurrenciesCount} Nations
                  </span>
                </div>
              </div>
            </div>

            {/* Mobile Refresh & Trends */}
            <div className="md:hidden flex items-center space-x-2">
              <button
                onClick={onOpenTrends}
                aria-label="View rate trends"
                className="p-2 text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                title="Historical Rate Trends"
              >
                <TrendingUp className="w-4 h-4" />
              </button>
              <button
                onClick={onRefresh}
                disabled={isLoading}
                aria-label="Refresh rates"
                className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-600' : ''}`} />
              </button>
            </div>
          </div>

          {/* Nav View Tabs */}
          <div className="flex items-center space-x-1 sm:space-x-3 text-sm font-medium text-slate-500 md:h-16 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('matrix')}
              className={`flex items-center space-x-1.5 px-2.5 py-1.5 md:py-0 md:h-16 text-xs sm:text-sm font-medium transition border-b-2 shrink-0 ${
                activeTab === 'matrix'
                  ? 'text-blue-600 border-blue-600 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>All Currencies</span>
            </button>
            <button
              onClick={() => setActiveTab('cart')}
              className={`flex items-center space-x-1.5 px-2.5 py-1.5 md:py-0 md:h-16 text-xs sm:text-sm font-medium transition border-b-2 shrink-0 ${
                activeTab === 'cart'
                  ? 'text-blue-600 border-blue-600 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Shopping Basket</span>
            </button>
            <button
              onClick={() => setActiveTab('travel')}
              className={`flex items-center space-x-1.5 px-2.5 py-1.5 md:py-0 md:h-16 text-xs sm:text-sm font-medium transition border-b-2 shrink-0 ${
                activeTab === 'travel'
                  ? 'text-blue-600 border-blue-600 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Plane className="w-4 h-4" />
              <span>Travel Budget</span>
            </button>
            <button
              onClick={() => setActiveTab('regional')}
              className={`flex items-center space-x-1.5 px-2.5 py-1.5 md:py-0 md:h-16 text-xs sm:text-sm font-medium transition border-b-2 shrink-0 ${
                activeTab === 'regional'
                  ? 'text-blue-600 border-blue-600 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Regional Insights</span>
            </button>
          </div>

          {/* Quick Actions & Live Status */}
          <div className="flex items-center space-x-2 justify-end">
            {/* Historical Trends Modal Trigger */}
            <button
              onClick={onOpenTrends}
              className="hidden lg:flex items-center space-x-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg border border-blue-200 transition shadow-xs"
              title="Interactive Rate Charts & 30-Day Trends"
            >
              <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
              <span>Rate Trends</span>
            </button>

            {/* Base Currency Trigger */}
            <button
              onClick={onSelectBaseCurrency}
              className="flex items-center space-x-2 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 border border-slate-200 rounded-lg transition shadow-xs"
              title="Change base currency"
            >
              <span className="text-base">{baseCurrency.flag}</span>
              <div className="text-left">
                <span className="font-bold text-slate-800">{baseCurrency.code}</span>
                <span className="text-slate-400 ml-1">({baseCurrency.symbol})</span>
              </div>
            </button>

            {/* Fee simulation badge/button */}
            <button
              onClick={onOpenFeeSettings}
              className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition shadow-xs ${
                feePercentage > 0
                  ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
              title="FX Spread & Bank Fee Calculator"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <span>{feePercentage > 0 ? `+${feePercentage}% Fee` : 'FX Fees'}</span>
            </button>

            {/* Export button */}
            <button
              onClick={onOpenExport}
              className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 shadow-xs hover:bg-slate-50 transition"
              title="Export report to CSV or summary"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export</span>
            </button>

            {/* Live Sync Status */}
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-xs font-medium text-white rounded-lg shadow-xs transition"
              title={
                ratesData?.isFallback
                  ? 'Using offline baseline. Click to attempt live connection.'
                  : `Source: ${ratesData?.provider || 'Live FX Market'}. Updated ${ratesData?.lastUpdated || 'Today'}. Click to pull latest live rates.`
              }
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">
                {isLoading ? 'Syncing...' : ratesData?.isFallback ? 'Offline (Sync)' : 'Live Rates'}
              </span>
              <span className="sm:hidden">
                {isLoading ? '...' : 'Sync'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

