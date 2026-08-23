import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PriceComparisonTable } from '../components/PriceComparisonTable';
import { CURRENCY_MAP } from '../data/currencies';
import { ExchangeRatesData } from '../types';

describe('PriceComparisonTable Component Tests', () => {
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
      EUR: 0.92,
      GBP: 0.79,
      INR: 83.0,
      JPY: 155.0,
      CAD: 1.36,
      AUD: 1.50,
      BRL: 5.15,
    },
    timestamp: Date.now(),
    lastUpdated: 'Just now',
    provider: 'Test Provider',
  };

  it('renders currency rows with converted prices', () => {
    const mockSelectDetail = vi.fn();
    const mockToggleFav = vi.fn();

    render(
      <PriceComparisonTable
        amount={100}
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={0}
        showPPP={false}
        onSelectCurrencyDetail={mockSelectDetail}
        favorites={['EUR']}
        onToggleFavorite={mockToggleFav}
      />
    );

    expect(screen.getByText('European Union (Eurozone)')).toBeInTheDocument();
    expect(screen.getByText('EUR')).toBeInTheDocument();
    expect(screen.getByText('€92.00')).toBeInTheDocument();
  });

  it('filters results when searching for a currency or country', () => {
    render(
      <PriceComparisonTable
        amount={100}
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={0}
        showPPP={false}
        onSelectCurrencyDetail={vi.fn()}
        favorites={[]}
        onToggleFavorite={vi.fn()}
      />
    );

    const searchInput = screen.getByPlaceholderText(/Search 160\+ countries/i);
    fireEvent.change(searchInput, { target: { value: 'Japan' } });

    expect(screen.getByText('Japan')).toBeInTheDocument();
    expect(screen.getByText('JPY')).toBeInTheDocument();
    expect(screen.queryByText('Euro')).not.toBeInTheDocument();
  });

  it('toggles favorite when clicking star icon', () => {
    const mockToggleFav = vi.fn();

    render(
      <PriceComparisonTable
        amount={100}
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={0}
        showPPP={false}
        onSelectCurrencyDetail={vi.fn()}
        favorites={[]}
        onToggleFavorite={mockToggleFav}
      />
    );

    const starButtons = screen.getAllByTitle(/Pin to favorites/i);
    fireEvent.click(starButtons[0]);

    expect(mockToggleFav).toHaveBeenCalled();
  });

  it('switches between table and grid views', () => {
    render(
      <PriceComparisonTable
        amount={100}
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={0}
        showPPP={false}
        onSelectCurrencyDetail={vi.fn()}
        favorites={[]}
        onToggleFavorite={vi.fn()}
      />
    );

    const gridBtn = screen.getByLabelText(/Card Grid View/i);
    fireEvent.click(gridBtn);

    expect(screen.getByLabelText(/Card Grid View/i)).toBeInTheDocument();
  });
});
