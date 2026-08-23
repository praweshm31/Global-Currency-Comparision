import React, { useState } from 'react';
import { X, Download, Copy, Check, FileText, Code } from 'lucide-react';
import { Currency, ExchangeRatesData } from '../types';
import { ALL_CURRENCIES } from '../data/currencies';
import { convertAmount, formatCurrencyValue } from '../services/exchangeRateService';

interface ExportSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  baseCurrency: Currency;
  ratesData: ExchangeRatesData | null;
  feePercentage: number;
}

export const ExportSummaryModal: React.FC<ExportSummaryModalProps> = ({
  isOpen,
  onClose,
  amount,
  baseCurrency,
  ratesData,
  feePercentage,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const rawRates = ratesData?.rates || {};
  const baseCode = ratesData?.base || 'USD';
  const effectiveAmount = amount * (1 + feePercentage / 100);

  // Generate CSV data
  const handleDownloadCSV = () => {
    const headers = ['Country', 'Region', 'Currency Code', 'Currency Name', 'Symbol', `Price (${baseCurrency.code})`, 'Converted Price', 'Exchange Rate', 'PPP Parity Factor'];
    const rows = ALL_CURRENCIES.map((c) => {
      const converted = convertAmount(effectiveAmount, baseCurrency.code, c.code, rawRates, baseCode);
      const rate = convertAmount(1, baseCurrency.code, c.code, rawRates, baseCode);
      return [
        `"${c.country}"`,
        `"${c.region}"`,
        `"${c.code}"`,
        `"${c.name}"`,
        `"${c.symbol}"`,
        amount.toFixed(2),
        converted.toFixed(c.minorUnits > 0 ? 2 : 0),
        rate.toFixed(4),
        c.pppFactor.toFixed(2),
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `global_price_comparison_${baseCurrency.code}_${amount}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Generate JSON data
  const handleDownloadJSON = () => {
    const data = {
      baseCurrency: baseCurrency.code,
      baseAmount: amount,
      feePercentage,
      effectiveAmount,
      timestamp: new Date().toISOString(),
      currenciesCount: ALL_CURRENCIES.length,
      comparisons: ALL_CURRENCIES.map((c) => {
        const converted = convertAmount(effectiveAmount, baseCurrency.code, c.code, rawRates, baseCode);
        const rate = convertAmount(1, baseCurrency.code, c.code, rawRates, baseCode);
        return {
          country: c.country,
          region: c.region,
          code: c.code,
          name: c.name,
          symbol: c.symbol,
          convertedPrice: converted,
          formattedPrice: formatCurrencyValue(converted, c.code),
          exchangeRate: rate,
          pppFactor: c.pppFactor,
        };
      }),
    };

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const link = document.createElement('a');
    link.setAttribute('href', jsonString);
    link.setAttribute('download', `global_currency_comparison_${baseCurrency.code}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy text summary
  const handleCopyText = () => {
    const topCurrencies = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD', 'CNY', 'BRL', 'SGD'];
    const lines = [
      `=== GLOBAL PRICE & CURRENCY COMPARISON REPORT ===`,
      `Base Price: ${formatCurrencyValue(amount, baseCurrency.code)} (${baseCurrency.country})`,
      feePercentage > 0 ? `FX Fee Applied: +${feePercentage}%` : '',
      `Total Currencies Analyzed: ${ALL_CURRENCIES.length} Countries`,
      `Generated: ${new Date().toLocaleString()}`,
      `-------------------------------------------------`,
      `Top International Equivalents:`,
      ...topCurrencies.map((code) => {
        const c = ALL_CURRENCIES.find((item) => item.code === code);
        if (!c) return '';
        const converted = convertAmount(effectiveAmount, baseCurrency.code, c.code, rawRates, baseCode);
        return `${c.flag} ${c.country} (${c.code}): ${formatCurrencyValue(converted, c.code)}`;
      }).filter(Boolean),
      `-------------------------------------------------`,
      `Full global dataset covers all 160+ world sovereign currencies.`,
    ].filter(Boolean).join('\n');

    navigator.clipboard.writeText(lines);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-slate-800">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <Download className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-800">Export Global Comparison Report</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            aria-label="Close export modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between text-xs font-mono">
            <div>
              <span className="text-slate-400 block font-medium">Dataset Scope:</span>
              <span className="text-slate-800 font-bold">{ALL_CURRENCIES.length} Countries & Territories</span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 block font-medium">Base Reference:</span>
              <span className="text-blue-600 font-bold">{formatCurrencyValue(amount, baseCurrency.code)}</span>
            </div>
          </div>

          {/* Export Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* CSV */}
            <button
              onClick={handleDownloadCSV}
              className="p-4 bg-slate-50 border border-slate-200 hover:border-blue-500 hover:bg-white rounded-xl text-left transition group flex flex-col justify-between shadow-2xs"
            >
              <div className="flex items-center space-x-2 mb-2">
                <FileText className="w-5 h-5 text-emerald-600" />
                <span className="font-bold text-sm text-slate-800 group-hover:text-blue-600 transition">
                  CSV Spreadsheet
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Compatible with Excel, Google Sheets, Flipkart & ERP inventory tools.
              </p>
            </button>

            {/* JSON */}
            <button
              onClick={handleDownloadJSON}
              className="p-4 bg-slate-50 border border-slate-200 hover:border-blue-500 hover:bg-white rounded-xl text-left transition group flex flex-col justify-between shadow-2xs"
            >
              <div className="flex items-center space-x-2 mb-2">
                <Code className="w-5 h-5 text-blue-600" />
                <span className="font-bold text-sm text-slate-800 group-hover:text-blue-600 transition">
                  JSON Data Feed
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Raw structured developer data payload with exact rates and metadata.
              </p>
            </button>
          </div>

          {/* Copy Plain Text Summary */}
          <button
            onClick={handleCopyText}
            className="w-full p-3.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl flex items-center justify-between transition text-xs shadow-2xs"
          >
            <div className="flex items-center space-x-2.5">
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-400" />}
              <span className="font-semibold text-slate-800">
                {copied ? 'Summary Copied to Clipboard!' : 'Copy Formatted Text Summary'}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 uppercase font-mono">Clipboard</span>
          </button>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-semibold transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
