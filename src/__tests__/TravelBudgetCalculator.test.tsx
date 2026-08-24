import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TravelBudgetCalculator } from '../components/TravelBudgetCalculator';
import { CURRENCY_MAP } from '../data/currencies';
import { ExchangeRatesData } from '../types';

describe('TravelBudgetCalculator Component & Category Allowances Tests', () => {
  const mockHomeCurrency = CURRENCY_MAP['INR'] || {
    code: 'INR',
    name: 'Indian Rupee',
    symbol: '₹',
    country: 'India',
    countryCode: 'IN',
    flag: '🇮🇳',
    region: 'Asia',
    pppFactor: 0.28,
    minorUnits: 2,
  };

  const mockRatesData: ExchangeRatesData = {
    base: 'USD',
    rates: {
      USD: 1.0,
      INR: 83.0,
      EUR: 0.92,
      GBP: 0.79,
      JPY: 155.0,
    },
    timestamp: Date.now(),
    lastUpdated: 'Just now',
    provider: 'Test Provider',
  };

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders initial Recommended Category Allowances and default categories', () => {
    render(
      <TravelBudgetCalculator
        homeCurrency={mockHomeCurrency}
        ratesData={mockRatesData}
      />
    );

    expect(screen.getByText(/RECOMMENDED CATEGORY ALLOWANCES/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Accommodation/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Food & Dining/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Transport & Transit/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Activities & Sightseeing/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Shopping & Gifts/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Emergency Buffer/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/100% Allocated/i)).toBeInTheDocument();
  });

  it('toggles Edit mode when clicking Edit button', () => {
    render(
      <TravelBudgetCalculator
        homeCurrency={mockHomeCurrency}
        ratesData={mockRatesData}
      />
    );

    const editBtn = screen.getByRole('button', { name: /Edit category allowances/i });
    expect(editBtn).toBeInTheDocument();
    fireEvent.click(editBtn);

    // Should now show Done button and Add category form
    expect(screen.getByRole('button', { name: /Done editing categories/i })).toBeInTheDocument();
    expect(screen.getByText(/Add Custom Category Allowance/i)).toBeInTheDocument();
  });

  it('allows user to add a new custom category allowance', () => {
    render(
      <TravelBudgetCalculator
        homeCurrency={mockHomeCurrency}
        ratesData={mockRatesData}
      />
    );

    // Enter edit mode
    fireEvent.click(screen.getByRole('button', { name: /Edit category allowances/i }));

    // Fill in new category form
    const inputName = screen.getByPlaceholderText(/e\.g\. Travel Insurance, Nightlife/i);
    const inputPct = screen.getByPlaceholderText(/Budget %/i);
    const addBtn = screen.getByRole('button', { name: /Add Category to Allowances/i });

    fireEvent.change(inputName, { target: { value: 'SIM Card & Data' } });
    fireEvent.change(inputPct, { target: { value: '8' } });
    fireEvent.click(addBtn);

    // Verify the new category appears in list
    expect(screen.getByDisplayValue('SIM Card & Data')).toBeInTheDocument();

    // Finish editing
    fireEvent.click(screen.getByRole('button', { name: /Done editing categories/i }));
    expect(screen.getByText('SIM Card & Data')).toBeInTheDocument();
    expect(screen.getByText('8% of total')).toBeInTheDocument();
  });

  it('allows user to edit category name and percentage', () => {
    render(
      <TravelBudgetCalculator
        homeCurrency={mockHomeCurrency}
        ratesData={mockRatesData}
      />
    );

    // Enter edit mode
    fireEvent.click(screen.getByRole('button', { name: /Edit category allowances/i }));

    const accommodationInput = screen.getByLabelText(/Edit name for Accommodation/i);
    const accommodationPct = screen.getByLabelText(/Percentage for Accommodation/i);

    fireEvent.change(accommodationInput, { target: { value: 'Luxury Hotels & Resorts' } });
    fireEvent.change(accommodationPct, { target: { value: '45' } });

    // Finish editing
    fireEvent.click(screen.getByRole('button', { name: /Done editing categories/i }));

    expect(screen.getByText('Luxury Hotels & Resorts')).toBeInTheDocument();
    expect(screen.getByText('45% of total')).toBeInTheDocument();
  });

  it('allows user to delete a category item', () => {
    render(
      <TravelBudgetCalculator
        homeCurrency={mockHomeCurrency}
        ratesData={mockRatesData}
      />
    );

    // Enter edit mode
    fireEvent.click(screen.getByRole('button', { name: /Edit category allowances/i }));

    // Delete "Emergency Buffer"
    const deleteBufferBtn = screen.getByLabelText(/Delete Emergency Buffer/i);
    fireEvent.click(deleteBufferBtn);

    // Exit edit mode
    fireEvent.click(screen.getByRole('button', { name: /Done editing categories/i }));

    expect(screen.queryByText('Emergency Buffer')).not.toBeInTheDocument();
  });

  it('allows user to auto-balance and reset categories to default', () => {
    render(
      <TravelBudgetCalculator
        homeCurrency={mockHomeCurrency}
        ratesData={mockRatesData}
      />
    );

    // Enter edit mode
    fireEvent.click(screen.getByRole('button', { name: /Edit category allowances/i }));

    // Auto-balance
    const autoBalanceBtn = screen.getByRole('button', { name: /Auto-Balance/i });
    fireEvent.click(autoBalanceBtn);

    // Reset categories
    const resetBtn = screen.getByRole('button', { name: /Reset/i });
    fireEvent.click(resetBtn);

    // Exit edit mode
    fireEvent.click(screen.getByRole('button', { name: /Done editing categories/i }));

    expect(screen.getAllByText(/Accommodation/i).length).toBeGreaterThan(0);
    expect(screen.getByText('35% of total')).toBeInTheDocument();
  });

  it('allows user to set total budget to 0 or clear it without sticking to 1', () => {
    render(
      <TravelBudgetCalculator
        homeCurrency={mockHomeCurrency}
        ratesData={mockRatesData}
      />
    );

    const budgetInput = screen.getByDisplayValue('2000');
    expect(budgetInput).toBeInTheDocument();

    // Set to 0
    fireEvent.change(budgetInput, { target: { value: '0' } });
    expect(budgetInput).toHaveValue(0);

    // Clear input
    fireEvent.change(budgetInput, { target: { value: '' } });
    expect(budgetInput).toHaveValue(null);

    // Set to 5000
    fireEvent.change(budgetInput, { target: { value: '5000' } });
    expect(budgetInput).toHaveValue(5000);
  });
});
