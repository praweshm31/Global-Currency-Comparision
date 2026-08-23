import React from 'react';
import { X, SlidersHorizontal, Check } from 'lucide-react';
import { Currency } from '../types';

interface FeeCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  feePercentage: number;
  setFeePercentage: (val: number) => void;
  baseCurrency: Currency;
  amount: number;
}

export const FeeCalculatorModal: React.FC<FeeCalculatorModalProps> = ({
  isOpen,
  onClose,
  feePercentage,
  setFeePercentage,
  baseCurrency,
  amount,
}) => {
  if (!isOpen) return null;

  const presets = [
    { label: 'No Fee (0%)', value: 0, desc: 'Pure interbank wholesale market rate' },
    { label: 'Wise / Revolut (0.5%)', value: 0.5, desc: 'Low-cost fintech transfer spread' },
    { label: 'Standard Credit Card (1.5%)', value: 1.5, desc: 'Standard Visa/Mastercard FX spread' },
    { label: 'Bank Foreign Fee (3.0%)', value: 3.0, desc: 'Typical international retail bank surcharge' },
    { label: 'Airport / Travel Kiosk (5.0%)', value: 5.0, desc: 'High physical cash exchange markup' },
  ];

  const calculatedFeeAmount = (amount * feePercentage) / 100;
  const totalWithFee = amount + calculatedFeeAmount;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-slate-800">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-800">FX Spread & Bank Fee Simulator</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            aria-label="Close fee simulator"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-500">
            Real-world banks, credit cards, and e-commerce platforms often add a foreign transaction fee or conversion markup on international purchases.
          </p>

          {/* Preset Buttons */}
          <div className="space-y-2">
            {presets.map((p) => {
              const isSelected = feePercentage === p.value;
              return (
                <button
                  key={p.label}
                  onClick={() => setFeePercentage(p.value)}
                  className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition ${
                    isSelected
                      ? 'bg-amber-50 border-amber-300 text-amber-900 ring-1 ring-amber-400'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div>
                    <span className="font-bold text-sm block text-slate-800">{p.label}</span>
                    <span className="text-[11px] text-slate-500">{p.desc}</span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-amber-600 shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>

          {/* Custom Percentage Slider */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase">Custom Fee Rate</span>
              <span className="text-base font-bold font-mono text-amber-700">{feePercentage.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              step="0.1"
              value={feePercentage}
              onChange={(e) => setFeePercentage(parseFloat(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          {/* Impact Preview */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5 font-mono text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Original Amount:</span>
              <span className="text-slate-800 font-bold">{baseCurrency.symbol} {amount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-amber-700">
              <span>Estimated Fee (+{feePercentage}%):</span>
              <span>+{baseCurrency.symbol} {calculatedFeeAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-900 font-bold pt-2 border-t border-slate-200 text-sm">
              <span>Total Effective Cost:</span>
              <span className="text-blue-600">{baseCurrency.symbol} {totalWithFee.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-xs"
          >
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
};
