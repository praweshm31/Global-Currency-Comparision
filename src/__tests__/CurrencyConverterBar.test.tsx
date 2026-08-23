import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CurrencyConverterBar } from '../components/CurrencyConverterBar';
import { CURRENCY_MAP } from '../data/currencies';
import { PRODUCT_PRESETS } from '../data/presets';
import { ExchangeRatesData } from '../types';

describe('CurrencyConverterBar Component Tests', () => {
  const mockBaseCurrency = CURRENCY_MAP['USD'] || {
    code: 'USD',
    name: 'US Dollar',
    symbol: '$',
    country: 'United States',
    countryCode: 'US',
    flag: '🇺🇸',
    region: 'North America',
    pppFactor: 1.0,
    minorUnits: 2,
  };

  const mockRatesData: ExchangeRatesData = {
    base: 'USD',
    rates: {
      USD: 1.0,
      INR: 83.0,
      EUR: 0.92,
      GBP: 0.79,
    },
    timestamp: Date.now(),
    lastUpdated: 'Just now',
    provider: 'Test Provider',
  };

  it('renders base currency, initial amount, and preset items', () => {
    const mockSetAmount = vi.fn();
    const mockOnOpenBase = vi.fn();
    const mockOnSelectPreset = vi.fn();
    const mockSetShowPPP = vi.fn();

    render(
      <CurrencyConverterBar
        amount={999}
        setAmount={mockSetAmount}
        baseCurrency={mockBaseCurrency}
        onOpenBaseSelector={mockOnOpenBase}
        selectedPreset={null}
        onSelectPreset={mockOnSelectPreset}
        presets={PRODUCT_PRESETS}
        showPPP={false}
        setShowPPP={mockSetShowPPP}
        ratesData={mockRatesData}
        feePercentage={0}
      />
    );

    expect(screen.getByPlaceholderText(/Enter amount/i)).toHaveValue(999);
    expect(screen.getByText('USD')).toBeInTheDocument();
    expect(screen.getByText(/United States/i, { selector: 'label' })).toBeInTheDocument();
  });

  it('allows user to enter custom amount', () => {
    const mockSetAmount = vi.fn();
    const mockOnSelectPreset = vi.fn();

    render(
      <CurrencyConverterBar
        amount={999}
        setAmount={mockSetAmount}
        baseCurrency={mockBaseCurrency}
        onOpenBaseSelector={vi.fn()}
        selectedPreset={null}
        onSelectPreset={mockOnSelectPreset}
        presets={PRODUCT_PRESETS}
        showPPP={false}
        setShowPPP={vi.fn()}
        ratesData={mockRatesData}
        feePercentage={0}
      />
    );

    const input = screen.getByPlaceholderText(/Enter amount/i);
    fireEvent.change(input, { target: { value: '1499' } });

    expect(mockSetAmount).toHaveBeenCalledWith(1499);
    expect(mockOnSelectPreset).toHaveBeenCalledWith(null);
  });

  it('triggers quick multipliers like 2x, 100, 500, 1000', () => {
    const mockSetAmount = vi.fn();

    render(
      <CurrencyConverterBar
        amount={500}
        setAmount={mockSetAmount}
        baseCurrency={mockBaseCurrency}
        onOpenBaseSelector={vi.fn()}
        selectedPreset={null}
        onSelectPreset={vi.fn()}
        presets={PRODUCT_PRESETS}
        showPPP={false}
        setShowPPP={vi.fn()}
        ratesData={mockRatesData}
        feePercentage={0}
      />
    );

    // Click 2x button
    const twoXBtn = screen.getByText('2x');
    fireEvent.click(twoXBtn);
    expect(mockSetAmount).toHaveBeenCalledWith(1000);

    // Click direct 100 button
    const direct100Btn = screen.getByText('100');
    fireEvent.click(direct100Btn);
    expect(mockSetAmount).toHaveBeenCalledWith(100);
  });

  it('toggles PPP Parity Mode when clicked', () => {
    const mockSetShowPPP = vi.fn();

    render(
      <CurrencyConverterBar
        amount={999}
        setAmount={vi.fn()}
        baseCurrency={mockBaseCurrency}
        onOpenBaseSelector={vi.fn()}
        selectedPreset={null}
        onSelectPreset={vi.fn()}
        presets={PRODUCT_PRESETS}
        showPPP={false}
        setShowPPP={mockSetShowPPP}
        ratesData={mockRatesData}
        feePercentage={0}
      />
    );

    const pppBtn = screen.getByRole('button', { name: /Nominal FX Mode/i });
    fireEvent.click(pppBtn);
    expect(mockSetShowPPP).toHaveBeenCalledWith(true);
  });
});
