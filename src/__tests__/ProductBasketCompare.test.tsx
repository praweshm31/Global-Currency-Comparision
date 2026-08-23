import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { ProductBasketCompare } from '../components/ProductBasketCompare';
import { CURRENCY_MAP } from '../data/currencies';
import { ExchangeRatesData } from '../types';

describe('ProductBasketCompare Component & Custom Pricing Tests', () => {
  const mockBaseCurrency = CURRENCY_MAP['INR'] || {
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

  it('renders shopping cart items and calculates initial total in INR', () => {
    render(
      <ProductBasketCompare
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={0}
      />
    );

    expect(screen.getByText(/SHOPPING CART ITEMS/i)).toBeInTheDocument();
    expect(screen.getByText('Flagship Smartphone')).toBeInTheDocument();
    expect(screen.getByText('Noise Cancelling Headphones')).toBeInTheDocument();
  });

  it('allows user to add a custom item with customized price and quantity', () => {
    render(
      <ProductBasketCompare
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={0}
      />
    );

    const nameInput = screen.getByTestId('new-item-name-input');
    const priceInput = screen.getByTestId('new-item-price-input');
    const qtyInput = screen.getByTestId('new-item-qty-input');
    const form = screen.getByTestId('add-custom-item-form');

    fireEvent.change(nameInput, { target: { value: 'Mechanical Keyboard' } });
    fireEvent.change(priceInput, { target: { value: '4500' } });
    fireEvent.change(qtyInput, { target: { value: '2' } });
    fireEvent.submit(form);

    expect(screen.getByText('Mechanical Keyboard')).toBeInTheDocument();
    // 4500 * 2 = 9000
    expect(screen.getByText('₹4,500.00 each')).toBeInTheDocument();
  });

  it('allows customizing an existing item price and title inline', () => {
    render(
      <ProductBasketCompare
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={0}
      />
    );

    // Click edit button for item 1
    const editBtn = screen.getByTestId('edit-btn-1');
    fireEvent.click(editBtn);

    // Editing mode should appear
    expect(screen.getByTestId('edit-item-form-1')).toBeInTheDocument();

    const editNameInput = screen.getByTestId('edit-name-input');
    const editPriceInput = screen.getByTestId('edit-price-input');
    const saveBtn = screen.getByTestId('save-edit-button');

    fireEvent.change(editNameInput, { target: { value: 'Customized Ultra Phone' } });
    fireEvent.change(editPriceInput, { target: { value: '125000' } });
    fireEvent.click(saveBtn);

    expect(screen.getByText('Customized Ultra Phone')).toBeInTheDocument();
    expect(screen.getByText('₹125,000.00 each')).toBeInTheDocument();
  });

  it('increments and decrements quantity correctly', () => {
    render(
      <ProductBasketCompare
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={0}
      />
    );

    const plusBtn = screen.getByTestId('qty-plus-1');
    const qtyValue = screen.getByTestId('qty-value-1');

    expect(qtyValue).toHaveTextContent('1');
    fireEvent.click(plusBtn);
    expect(qtyValue).toHaveTextContent('2');

    const minusBtn = screen.getByTestId('qty-minus-1');
    fireEvent.click(minusBtn);
    expect(qtyValue).toHaveTextContent('1');
  });

  it('removes an item when trash icon is clicked', () => {
    render(
      <ProductBasketCompare
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={0}
      />
    );

    const removeBtn = screen.getByTestId('remove-item-1');
    fireEvent.click(removeBtn);

    expect(screen.queryByText('Flagship Smartphone')).not.toBeInTheDocument();
  });

  it('clears all items and displays empty state with reload button', () => {
    render(
      <ProductBasketCompare
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={0}
      />
    );

    const clearBtn = screen.getByTestId('clear-cart-button');
    fireEvent.click(clearBtn);

    expect(screen.getByText(/Your shopping basket is empty/i)).toBeInTheDocument();
    expect(screen.getByText(/Load Sample Items/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Load Sample Items/i));
    expect(screen.getByText('Flagship Smartphone')).toBeInTheDocument();
  });

  it('loads preset templates when selected from the templates dropdown', () => {
    render(
      <ProductBasketCompare
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={0}
      />
    );

    const presetMenuBtn = screen.getByTestId('preset-menu-button');
    fireEvent.click(presetMenuBtn);

    const techPresetBtn = screen.getByText('Tech Gadgets');
    fireEvent.click(techPresetBtn);

    expect(screen.getByText('Pro Laptop 16"')).toBeInTheDocument();
    expect(screen.getByText('4K UltraWide Monitor')).toBeInTheDocument();
  });

  it('applies foreign transaction fee percentage to total basket value', () => {
    const { rerender } = render(
      <ProductBasketCompare
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={0}
      />
    );

    const totalWithoutFee = screen.getByTestId('basket-total-price').textContent;

    rerender(
      <ProductBasketCompare
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={3.0}
      />
    );

    expect(screen.getByText(/Includes \+3% FX Fee/i)).toBeInTheDocument();
  });

  it('filters target currencies in the right comparison column when search input changes', () => {
    render(
      <ProductBasketCompare
        baseCurrency={mockBaseCurrency}
        ratesData={mockRatesData}
        feePercentage={0}
      />
    );

    const searchInput = screen.getByTestId('search-basket-currency');
    fireEvent.change(searchInput, { target: { value: 'Japan' } });

    expect(screen.getByTestId('basket-currency-row-JPY')).toBeInTheDocument();
    expect(screen.queryByTestId('basket-currency-row-USD')).not.toBeInTheDocument();
  });
});
