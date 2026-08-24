import React, { useState, useEffect, useCallback } from 'react';
import { Currency, ExchangeRatesData, ProductPreset } from './types';
import { ALL_CURRENCIES, CURRENCY_MAP } from './data/currencies';
import { PRODUCT_PRESETS } from './data/presets';
import { fetchLiveRates, getBaselineRates, convertAmount } from './services/exchangeRateService';
import { Header } from './components/Header';
import { LiveMarketTicker } from './components/LiveMarketTicker';
import { CurrencyConverterBar } from './components/CurrencyConverterBar';
import { PriceComparisonTable } from './components/PriceComparisonTable';
import { ProductBasketCompare } from './components/ProductBasketCompare';
import { TravelBudgetCalculator } from './components/TravelBudgetCalculator';
import { RegionalStats } from './components/RegionalStats';
import { CurrencySelectModal } from './components/CurrencySelectModal';
import { CurrencyDetailModal } from './components/CurrencyDetailModal';
import { CurrencyTrendsModal } from './components/CurrencyTrendsModal';
import { FeeCalculatorModal } from './components/FeeCalculatorModal';
import { ExportSummaryModal } from './components/ExportSummaryModal';
import { Analytics } from '@vercel/analytics/react';

export default function App() {
  // Base state
  const [baseCurrency, setBaseCurrency] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem('global_fx_base_curr');
      if (saved && CURRENCY_MAP[saved]) return CURRENCY_MAP[saved];
    } catch {}
    return CURRENCY_MAP['USD'] || ALL_CURRENCIES[0];
  });

  const [selectedPreset, setSelectedPreset] = useState<ProductPreset | null>(PRODUCT_PRESETS[0]);
  const [amount, setAmount] = useState<number>(PRODUCT_PRESETS[0].defaultPriceUSD);
  const [ratesData, setRatesData] = useState<ExchangeRatesData | null>(null);
  const [isLoadingRates, setIsLoadingRates] = useState<boolean>(false);
  const [showPPP, setShowPPP] = useState<boolean>(false);
  const [feePercentage, setFeePercentage] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'matrix' | 'cart' | 'travel' | 'regional'>('matrix');

  // Favorites
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('global_fx_favorites');
      if (saved) return JSON.parse(saved);
    } catch {}
    return ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD', 'AED', 'SGD'];
  });

  // Modal controls
  const [isBaseSelectorOpen, setIsBaseSelectorOpen] = useState(false);
  const [isFeeModalOpen, setIsFeeModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isTrendsModalOpen, setIsTrendsModalOpen] = useState(false);
  const [trendsTargetCurrency, setTrendsTargetCurrency] = useState<Currency | undefined>(undefined);
  const [selectedCurrencyDetail, setSelectedCurrencyDetail] = useState<Currency | null>(null);

  // Open trends modal
  const handleOpenTrends = (target?: Currency) => {
    setTrendsTargetCurrency(target || CURRENCY_MAP['EUR'] || ALL_CURRENCIES[1]);
    setIsTrendsModalOpen(true);
  };

  // Load exchange rates with optional forced live refresh
  const loadRates = useCallback(async (baseCode: string, force: boolean = false) => {
    setIsLoadingRates(true);
    try {
      const data = await fetchLiveRates(baseCode, force);
      setRatesData(data);
    } catch (err) {
      console.warn('Failed to fetch live rates, falling back to baseline:', err);
      setRatesData(getBaselineRates(baseCode));
    } finally {
      setIsLoadingRates(false);
    }
  }, []);

  // Fetch rates on mount and when base currency changes
  useEffect(() => {
    loadRates(baseCurrency.code);
  }, [baseCurrency.code, loadRates]);

  // Periodic daily & intraday rate sync every 5 minutes + window focus/online listener
  useEffect(() => {
    const interval = setInterval(() => {
      loadRates(baseCurrency.code, false);
    }, 5 * 60 * 1000);

    const handleFocus = () => {
      loadRates(baseCurrency.code, false);
    };

    const handleOnline = () => {
      loadRates(baseCurrency.code, true);
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('online', handleOnline);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('online', handleOnline);
    };
  }, [baseCurrency.code, loadRates]);

  // Persist base currency
  const handleSelectBaseCurrency = (curr: Currency) => {
    setBaseCurrency(curr);
    try {
      localStorage.setItem('global_fx_base_curr', curr.code);
    } catch {}
    // If preset is active, re-calculate preset value in new base currency
    if (selectedPreset && ratesData) {
      const converted = convertAmount(
        selectedPreset.defaultPriceUSD,
        'USD',
        curr.code,
        ratesData.rates,
        ratesData.base
      );
      setAmount(Math.round(converted * 100) / 100);
    }
  };

  // Toggle favorite
  const handleToggleFavorite = (code: string) => {
    setFavorites((prev) => {
      const updated = prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code];
      try {
        localStorage.setItem('global_fx_favorites', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-blue-600 selection:text-white">
      {/* Top Global Navigation Bar */}
      <Header
        ratesData={ratesData}
        isLoading={isLoadingRates}
        onRefresh={() => loadRates(baseCurrency.code, true)}
        baseCurrency={baseCurrency}
        onSelectBaseCurrency={() => setIsBaseSelectorOpen(true)}
        onOpenExport={() => setIsExportModalOpen(true)}
        onOpenFeeSettings={() => setIsFeeModalOpen(true)}
        onOpenTrends={() => handleOpenTrends()}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        feePercentage={feePercentage}
        totalCurrenciesCount={ALL_CURRENCIES.length}
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Real-Time Live Forex Market Ticker & Sync Status */}
        <LiveMarketTicker
          baseCurrency={baseCurrency}
          ratesData={ratesData}
          isLoading={isLoadingRates}
          onRefresh={() => loadRates(baseCurrency.code, true)}
        />

        {/* Converter and Price Input Bar */}
        <CurrencyConverterBar
          amount={amount}
          setAmount={setAmount}
          baseCurrency={baseCurrency}
          onOpenBaseSelector={() => setIsBaseSelectorOpen(true)}
          selectedPreset={selectedPreset}
          onSelectPreset={setSelectedPreset}
          presets={PRODUCT_PRESETS}
          showPPP={showPPP}
          setShowPPP={setShowPPP}
          ratesData={ratesData}
          feePercentage={feePercentage}
          onOpenTrends={() => handleOpenTrends()}
        />

        {/* Tab 1: All Currencies Matrix (160+ countries) */}
        {activeTab === 'matrix' && (
          <PriceComparisonTable
            amount={amount}
            baseCurrency={baseCurrency}
            ratesData={ratesData}
            feePercentage={feePercentage}
            showPPP={showPPP}
            onSelectCurrencyDetail={(curr) => setSelectedCurrencyDetail(curr)}
            onOpenTrends={(curr) => handleOpenTrends(curr)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {/* Tab 2: Multi-Item Shopping Cart Basket */}
        {activeTab === 'cart' && (
          <ProductBasketCompare
            baseCurrency={baseCurrency}
            ratesData={ratesData}
            feePercentage={feePercentage}
          />
        )}

        {/* Tab 3: Travel Budget & Daily Expense Calculator */}
        {activeTab === 'travel' && (
          <TravelBudgetCalculator
            homeCurrency={baseCurrency}
            ratesData={ratesData}
            onOpenTrends={(from, to) => {
              setTrendsTargetCurrency(to);
              setIsTrendsModalOpen(true);
            }}
          />
        )}

        {/* Tab 4: Regional Insights & PPP Analytics */}
        {activeTab === 'regional' && (
          <RegionalStats
            amount={amount}
            baseCurrency={baseCurrency}
            ratesData={ratesData}
          />
        )}
      </main>

      {/* Footer Status Bar */}
      <footer id="app-footer" className="bg-slate-100 border-t border-slate-200 text-slate-500 py-3.5 text-xs mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
          <div className="flex items-center space-x-2 font-medium">
            <span className="font-bold text-slate-700">GlobexRate Matrix</span>
            <span>•</span>
            <span>Covering {ALL_CURRENCIES.length} Global Sovereign Currencies</span>
          </div>
          <div className="flex items-center space-x-3 text-slate-500">
            <span>Market Status: Live Sync</span>
            <span>•</span>
            <span>Pricing Engine v4.2</span>
            <span>•</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200 text-slate-700 border border-slate-300/80">
              Created by pm31
            </span>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {/* Historical Currency Trends & 30D Interactive Chart Modal */}
      <CurrencyTrendsModal
        isOpen={isTrendsModalOpen}
        onClose={() => setIsTrendsModalOpen(false)}
        initialFromCurrency={baseCurrency}
        initialToCurrency={trendsTargetCurrency}
        ratesData={ratesData}
      />

      {/* Base Currency Picker Modal */}
      <CurrencySelectModal
        isOpen={isBaseSelectorOpen}
        onClose={() => setIsBaseSelectorOpen(false)}
        selectedCurrency={baseCurrency}
        onSelect={handleSelectBaseCurrency}
        title="Choose Base Currency"
      />

      {/* Currency Deep-Dive Detail Modal */}
      <CurrencyDetailModal
        currency={selectedCurrencyDetail}
        baseCurrency={baseCurrency}
        onClose={() => setSelectedCurrencyDetail(null)}
        ratesData={ratesData}
        feePercentage={feePercentage}
      />

      {/* FX Fee & Spread Calculator Modal */}
      <FeeCalculatorModal
        isOpen={isFeeModalOpen}
        onClose={() => setIsFeeModalOpen(false)}
        feePercentage={feePercentage}
        setFeePercentage={setFeePercentage}
        baseCurrency={baseCurrency}
        amount={amount}
      />

      {/* Export Report to CSV / JSON Modal */}
      <ExportSummaryModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        amount={amount}
        baseCurrency={baseCurrency}
        ratesData={ratesData}
        feePercentage={feePercentage}
      />

      {/* Vercel Web Analytics */}
      <Analytics />
    </div>
  );
}

