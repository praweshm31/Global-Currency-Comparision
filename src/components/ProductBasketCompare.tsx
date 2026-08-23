import React, { useState, useEffect, useMemo } from 'react';
import {
  ShoppingCart,
  Plus,
  Trash2,
  Globe,
  Edit2,
  Check,
  RotateCcw,
  Sparkles,
  Copy,
  FolderOpen,
  ArrowRight,
  Package,
  Layers,
} from 'lucide-react';
import { Currency, ExchangeRatesData, CartItem } from '../types';
import { ALL_CURRENCIES } from '../data/currencies';
import { convertAmount, formatCurrencyValue } from '../services/exchangeRateService';

interface ProductBasketCompareProps {
  baseCurrency: Currency;
  ratesData: ExchangeRatesData | null;
  feePercentage: number;
}

const STORAGE_KEY = 'globex_custom_cart_items_v2';

const DEFAULT_ITEMS: CartItem[] = [
  { id: '1', name: 'Flagship Smartphone', category: 'Electronics', price: 999, quantity: 1 },
  { id: '2', name: 'Noise Cancelling Headphones', category: 'Electronics', price: 199, quantity: 1 },
  { id: '3', name: 'Protective Leather Case', category: 'Accessories', price: 39, quantity: 2 },
  { id: '4', name: 'Annual Software License', category: 'Services', price: 120, quantity: 1 },
];

const PRESET_BASKETS = [
  {
    name: 'Tech Gadgets',
    icon: '📱',
    items: [
      { id: 't1', name: 'Pro Laptop 16"', category: 'Electronics', price: 1999, quantity: 1 },
      { id: 't2', name: 'Flagship Smartphone', category: 'Electronics', price: 999, quantity: 1 },
      { id: 't3', name: 'Wireless Earbuds', category: 'Accessories', price: 249, quantity: 1 },
      { id: 't4', name: '4K UltraWide Monitor', category: 'Electronics', price: 699, quantity: 1 },
    ],
  },
  {
    name: 'Travel Bundle',
    icon: '✈️',
    items: [
      { id: 'tr1', name: 'Flight Ticket (Return)', category: 'Travel', price: 750, quantity: 1 },
      { id: 'tr2', name: 'Boutique Hotel (4 Nights)', category: 'Lodging', price: 560, quantity: 1 },
      { id: 'tr3', name: 'Travel Insurance Pack', category: 'Services', price: 65, quantity: 1 },
      { id: 'tr4', name: 'High-Capacity Power Bank', category: 'Accessories', price: 45, quantity: 2 },
    ],
  },
  {
    name: 'Subscriptions & SaaS',
    icon: '💻',
    items: [
      { id: 's1', name: 'Cloud Storage 2TB (Annual)', category: 'Software', price: 99, quantity: 1 },
      { id: 's2', name: 'Streaming Premium (Annual)', category: 'Entertainment', price: 140, quantity: 1 },
      { id: 's3', name: 'Productivity Suite (Annual)', category: 'Work', price: 180, quantity: 1 },
      { id: 's4', name: 'Music Streaming Family (Annual)', category: 'Entertainment', price: 120, quantity: 1 },
    ],
  },
  {
    name: 'Coffee & Daily Basket',
    icon: '☕',
    items: [
      { id: 'c1', name: 'Artisan Espresso (x30)', category: 'Food & Drink', price: 120, quantity: 1 },
      { id: 'c2', name: 'Specialty Roasted Beans (1kg)', category: 'Food & Drink', price: 35, quantity: 2 },
      { id: 'c3', name: 'French Press Maker', category: 'Kitchen', price: 28, quantity: 1 },
    ],
  },
];

export const ProductBasketCompare: React.FC<ProductBasketCompareProps> = ({
  baseCurrency,
  ratesData,
  feePercentage,
}) => {
  // Load saved custom cart from localStorage or fallback to defaults
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not load saved cart:', e);
    }
    return DEFAULT_ITEMS;
  });

  // Editing state for customizing existing item
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editName, setEditName] = useState<string>('');
  const [editPrice, setEditPrice] = useState<string>('');
  const [editCategory, setEditCategory] = useState<string>('');

  // Add new custom item form
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemQty, setNewItemQty] = useState('1');
  const [newItemCategory, setNewItemCategory] = useState('Custom');

  // Search filter for global comparison currencies
  const [searchTarget, setSearchTarget] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');
  const [showPresetsMenu, setShowPresetsMenu] = useState(false);

  // Sync to local storage whenever items change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn('Could not save cart:', e);
    }
  }, [items]);

  // Cart total calculations
  const totalBasePrice = useMemo(() => {
    return items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);
  }, [items]);

  const totalItemCount = useMemo(() => {
    return items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  }, [items]);

  const feeAmount = (totalBasePrice * feePercentage) / 100;
  const totalWithFee = totalBasePrice + feeAmount;

  // Add Item Handler
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !newItemPrice) return;
    const priceNum = parseFloat(newItemPrice);
    const qtyNum = parseInt(newItemQty, 10) || 1;
    if (isNaN(priceNum) || priceNum < 0) return;

    const newItem: CartItem = {
      id: Date.now().toString(),
      name: newItemName.trim(),
      category: newItemCategory || 'Custom',
      price: priceNum,
      quantity: Math.max(1, qtyNum),
    };

    setItems((prev) => [...prev, newItem]);
    setNewItemName('');
    setNewItemPrice('');
    setNewItemQty('1');
  };

  // Start editing an item
  const handleStartEdit = (item: CartItem) => {
    setEditingItemId(item.id);
    setEditName(item.name);
    setEditPrice(item.price.toString());
    setEditCategory(item.category || 'General');
  };

  // Save edited item
  const handleSaveEdit = (id: string) => {
    const parsedPrice = parseFloat(editPrice);
    if (!editName.trim() || isNaN(parsedPrice) || parsedPrice < 0) {
      setEditingItemId(null);
      return;
    }

    setItems((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              name: editName.trim(),
              price: parsedPrice,
              category: editCategory.trim() || i.category,
            }
          : i
      )
    );
    setEditingItemId(null);
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditingItemId(null);
  };

  // Remove Item
  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    if (editingItemId === id) {
      setEditingItemId(null);
    }
  };

  // Update Quantity
  const handleUpdateQty = (id: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveItem(id);
    } else {
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i))
      );
    }
  };

  // Update inline unit price directly
  const handleUpdateUnitPrice = (id: string, newPrice: number) => {
    if (isNaN(newPrice) || newPrice < 0) return;
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, price: newPrice } : i))
    );
  };

  // Duplicate Item
  const handleDuplicateItem = (item: CartItem) => {
    const duplicated: CartItem = {
      id: Date.now().toString(),
      name: `${item.name} (Copy)`,
      category: item.category,
      price: item.price,
      quantity: item.quantity,
    };
    setItems((prev) => [...prev, duplicated]);
  };

  // Reset to default sample items
  const handleResetDefaults = () => {
    setItems(DEFAULT_ITEMS);
    setEditingItemId(null);
  };

  // Clear all items
  const handleClearCart = () => {
    setItems([]);
    setEditingItemId(null);
  };

  // Load a preset template
  const handleLoadPreset = (presetItems: CartItem[]) => {
    // Generate fresh ids
    const mapped = presetItems.map((item, idx) => ({
      ...item,
      id: `${Date.now()}_${idx}`,
    }));
    setItems(mapped);
    setShowPresetsMenu(false);
    setEditingItemId(null);
  };

  // Unique categories in current cart
  const existingCategories = useMemo(() => {
    const cats = new Set(items.map((i) => i.category).filter(Boolean));
    return ['All', ...Array.from(cats)];
  }, [items]);

  // Filtered items by category
  const filteredCartItems = useMemo(() => {
    if (selectedCategoryFilter === 'All') return items;
    return items.filter((i) => i.category === selectedCategoryFilter);
  }, [items, selectedCategoryFilter]);

  // Filtered comparison targets
  const targetCurrencies = useMemo(() => {
    if (!searchTarget) return ALL_CURRENCIES;
    const q = searchTarget.toLowerCase();
    return ALL_CURRENCIES.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }, [searchTarget]);

  return (
    <div className="space-y-6" data-testid="cart-container">
      {/* Top Banner / Overview */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs text-slate-900">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg font-bold text-slate-900">
                    Custom Shopping Cart & Global Basket Evaluator
                  </h2>
                  <span className="text-[11px] font-bold uppercase px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full">
                    {items.length} Items ({totalItemCount} Units)
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Build, customize prices, and compare your multi-item cart across all 160+ world currencies instantly.
                </p>
              </div>
            </div>
          </div>

          {/* Basket Total Pill */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-3 text-right flex flex-col justify-center min-w-[200px]">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
              Basket Total ({baseCurrency.code})
            </span>
            <span className="text-2xl font-bold font-mono text-blue-600" data-testid="basket-total-price">
              {formatCurrencyValue(totalWithFee, baseCurrency.code)}
            </span>
            {feePercentage > 0 && (
              <span className="text-[10px] text-amber-700 font-medium">
                Includes +{feePercentage}% FX Fee ({formatCurrencyValue(feeAmount, baseCurrency.code)})
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Two Column Layout: Cart Items on Left, Converted Global Totals on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Cart & Customizable Pricing Manager */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs text-slate-800">
            {/* Header & Quick Action Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-4 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
                  <span>SHOPPING CART ITEMS ({items.length})</span>
                  <span className="text-blue-600 font-semibold lowercase">in {baseCurrency.code}</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Click any price or name to customize its value
                </p>
              </div>

              {/* Template Presets & Action Buttons */}
              <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                {/* Presets Dropdown Toggle */}
                <div className="relative">
                  <button
                    onClick={() => setShowPresetsMenu(!showPresetsMenu)}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium flex items-center space-x-1 transition"
                    title="Load preset basket templates"
                    data-testid="preset-menu-button"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>Templates</span>
                  </button>

                  {showPresetsMenu && (
                    <div className="absolute left-0 sm:right-0 sm:left-auto top-full mt-1.5 w-64 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-20 space-y-1 animate-in fade-in zoom-in-95 duration-100">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
                        Load Basket Preset
                      </div>
                      {PRESET_BASKETS.map((preset) => (
                        <button
                          key={preset.name}
                          onClick={() => handleLoadPreset(preset.items as CartItem[])}
                          className="w-full text-left p-2 rounded-lg hover:bg-slate-50 flex items-center justify-between text-xs transition group"
                        >
                          <div className="flex items-center space-x-2">
                            <span className="text-base">{preset.icon}</span>
                            <div>
                              <span className="font-semibold text-slate-800 block group-hover:text-blue-600">
                                {preset.name}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {preset.items.length} items
                              </span>
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Reset Defaults */}
                <button
                  onClick={handleResetDefaults}
                  className="p-1.5 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                  title="Reset to default items"
                  aria-label="Reset to default items"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                {/* Clear All */}
                {items.length > 0 && (
                  <button
                    onClick={handleClearCart}
                    className="p-1.5 text-slate-400 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 rounded-lg transition"
                    title="Clear shopping cart"
                    aria-label="Clear shopping cart"
                    data-testid="clear-cart-button"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Chips if multiple categories */}
            {existingCategories.length > 2 && (
              <div className="flex items-center space-x-1.5 overflow-x-auto pb-2 mb-2 scrollbar-none">
                {existingCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategoryFilter(cat)}
                    className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap transition ${
                      selectedCategoryFilter === cat
                        ? 'bg-blue-600 text-white font-semibold'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Items List */}
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1" data-testid="cart-items-list">
              {filteredCartItems.map((item) => {
                const isEditing = editingItemId === item.id;
                const lineTotal = item.price * item.quantity;

                if (isEditing) {
                  return (
                    /* Inline Editing Mode for Customizing Price & Details */
                    <div
                      key={item.id}
                      className="bg-blue-50/50 border-2 border-blue-400 rounded-xl p-3 space-y-3 shadow-xs animate-in fade-in duration-150"
                      data-testid={`edit-item-form-${item.id}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase text-blue-700 flex items-center space-x-1">
                          <Edit2 className="w-3 h-3" />
                          <span>Customize Item & Price</span>
                        </span>
                        <button
                          onClick={handleCancelEdit}
                          className="text-xs text-slate-400 hover:text-slate-600"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                        {/* Edit Name */}
                        <div className="sm:col-span-6">
                          <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                            Item Title
                          </label>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                            placeholder="Item name"
                            data-testid="edit-name-input"
                          />
                        </div>

                        {/* Edit Custom Unit Price */}
                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                            Unit Price ({baseCurrency.symbol})
                          </label>
                          <input
                            type="number"
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="0.00"
                            min="0"
                            step="any"
                            data-testid="edit-price-input"
                          />
                        </div>

                        {/* Edit Category */}
                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                            Category
                          </label>
                          <input
                            type="text"
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Category"
                          />
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-mono font-semibold text-slate-600">
                          New Line Total:{' '}
                          <strong className="text-blue-700">
                            {formatCurrencyValue(
                              (parseFloat(editPrice) || 0) * item.quantity,
                              baseCurrency.code
                            )}
                          </strong>
                        </span>
                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(item.id)}
                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 shadow-xs transition"
                            data-testid="save-edit-button"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Save Price</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  /* Standard Card with Direct Interactive Price Editing */
                  <div
                    key={item.id}
                    className="bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition shadow-2xs group"
                    data-testid={`cart-item-${item.id}`}
                  >
                    {/* Item Information & Customizable Unit Price */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-sm text-slate-900 truncate">
                          {item.name}
                        </span>
                        {item.category && (
                          <span className="text-[10px] font-medium bg-slate-200/70 text-slate-600 px-1.5 py-0.5 rounded">
                            {item.category}
                          </span>
                        )}
                      </div>

                      {/* Interactive Unit Price Customizer */}
                      <div className="flex items-center space-x-2 mt-1">
                        <button
                          onClick={() => handleStartEdit(item)}
                          className="flex items-center space-x-1 text-xs text-slate-500 hover:text-blue-600 group-hover:text-slate-700 transition font-mono"
                          title="Click to customize price"
                          data-testid={`customize-price-${item.id}`}
                        >
                          <span>
                            {formatCurrencyValue(item.price, baseCurrency.code)} each
                          </span>
                          <Edit2 className="w-3 h-3 opacity-0 group-hover:opacity-100 text-blue-600 transition" />
                        </button>

                        <span className="text-slate-300">•</span>

                        {/* Quick inline quick unit price prompt */}
                        <span className="text-[10px] text-slate-400">
                          Unit Cost
                        </span>
                      </div>
                    </div>

                    {/* Quantity Selector, Line Total & Quick Actions */}
                    <div className="flex items-center justify-between sm:justify-end space-x-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      {/* Quantity Selector */}
                      <div className="flex items-center space-x-1 bg-white border border-slate-200 rounded-lg p-0.5 shadow-2xs">
                        <button
                          onClick={() => handleUpdateQty(item.id, item.quantity - 1)}
                          className="w-6 h-6 flex items-center justify-center text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded transition font-bold"
                          title="Decrease quantity"
                          data-testid={`qty-minus-${item.id}`}
                        >
                          -
                        </button>
                        <span
                          className="text-xs font-mono font-bold text-slate-800 px-1 min-w-[20px] text-center"
                          data-testid={`qty-value-${item.id}`}
                        >
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                          className="w-6 h-6 flex items-center justify-center text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded transition font-bold"
                          title="Increase quantity"
                          data-testid={`qty-plus-${item.id}`}
                        >
                          +
                        </button>
                      </div>

                      {/* Formatted Line Subtotal */}
                      <div className="text-right min-w-[85px]">
                        <span
                          className="font-bold text-sm sm:text-base font-mono text-slate-900 block"
                          data-testid={`item-total-${item.id}`}
                        >
                          {formatCurrencyValue(lineTotal, baseCurrency.code)}
                        </span>
                      </div>

                      {/* Action Icons */}
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleStartEdit(item)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition"
                          title="Customize item details & price"
                          aria-label="Edit item"
                          data-testid={`edit-btn-${item.id}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDuplicateItem(item)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition hidden sm:inline-block"
                          title="Duplicate item"
                          aria-label="Duplicate item"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                          title="Remove item"
                          aria-label="Remove item"
                          data-testid={`remove-item-${item.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {items.length === 0 && (
                <div className="py-12 text-center text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl space-y-2">
                  <ShoppingCart className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="text-xs font-semibold text-slate-700">
                    Your shopping basket is empty
                  </p>
                  <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                    Add a customized item below or load one of the quick starter templates.
                  </p>
                  <div className="pt-2">
                    <button
                      onClick={handleResetDefaults}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition"
                    >
                      Load Sample Items
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ADD CUSTOM ITEM FORM */}
            <form
              onSubmit={handleAddItem}
              className="mt-4 pt-4 border-t border-slate-100 space-y-2.5"
              data-testid="add-custom-item-form"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 uppercase flex items-center space-x-1.5">
                  <Plus className="w-3.5 h-3.5 text-blue-600" />
                  <span>Add Custom Item & Price</span>
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  Base: {baseCurrency.code} ({baseCurrency.symbol})
                </span>
              </div>

              <div className="grid grid-cols-12 gap-2">
                {/* Item Name Input */}
                <input
                  type="text"
                  placeholder="Item Name (e.g. Flight, Laptop, Hotel)"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="col-span-12 sm:col-span-5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                  data-testid="new-item-name-input"
                  required
                />

                {/* Customized Price Input */}
                <div className="col-span-6 sm:col-span-3 relative">
                  <input
                    type="number"
                    placeholder={`Price (${baseCurrency.symbol})`}
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-mono font-bold transition"
                    min="0"
                    step="any"
                    data-testid="new-item-price-input"
                    required
                  />
                </div>

                {/* Quantity Input */}
                <div className="col-span-3 sm:col-span-2">
                  <input
                    type="number"
                    placeholder="Qty"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-mono text-center transition"
                    min="1"
                    data-testid="new-item-qty-input"
                  />
                </div>

                {/* Add Button */}
                <button
                  type="submit"
                  className="col-span-3 sm:col-span-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1 transition shadow-xs py-2"
                  title="Add customized item to basket"
                  data-testid="add-item-submit-button"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Add</span>
                </button>
              </div>
            </form>

            {/* Cart Summary Totals Footer */}
            {items.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 font-mono">
                <div className="flex items-center space-x-2">
                  <span>Subtotal ({items.length} items):</span>
                  <span className="font-bold text-slate-800">
                    {formatCurrencyValue(totalBasePrice, baseCurrency.code)}
                  </span>
                </div>
                {feePercentage > 0 && (
                  <div className="text-amber-800">
                    + Fee ({feePercentage}%):{' '}
                    <span className="font-bold">
                      {formatCurrencyValue(feeAmount, baseCurrency.code)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Global Basket Value Across All World Currencies */}
        <div className="lg:col-span-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs text-slate-800 flex flex-col h-full">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-2">
                  <Globe className="w-4 h-4 text-blue-600" />
                  <span>Global Basket Value ({targetCurrencies.length} Nations)</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Total equivalent value of all {items.length} customized items
                </p>
              </div>

              {/* Search target currencies */}
              <input
                type="text"
                placeholder="Search country or currency..."
                value={searchTarget}
                onChange={(e) => setSearchTarget(e.target.value)}
                className="bg-slate-100 border-none rounded-xl px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-xs"
                data-testid="search-basket-currency"
              />
            </div>

            {/* Responsive Table of Converted Basket Totals */}
            <div
              className="max-h-[520px] overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white flex-1"
              data-testid="global-basket-matrix"
            >
              {targetCurrencies.map((curr) => {
                const rawRates = ratesData?.rates || {};
                const baseCode = ratesData?.base || 'USD';
                const convertedBasket = convertAmount(
                  totalWithFee,
                  baseCurrency.code,
                  curr.code,
                  rawRates,
                  baseCode
                );

                const isBase = curr.code === baseCurrency.code;
                const directRate = convertAmount(1, baseCurrency.code, curr.code, rawRates, baseCode);

                return (
                  <div
                    key={curr.code}
                    className={`p-3 flex items-center justify-between hover:bg-slate-50 transition-colors ${
                      isBase ? 'bg-blue-50/50' : ''
                    }`}
                    data-testid={`basket-currency-row-${curr.code}`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <span className="text-2xl shrink-0" role="img" aria-label={curr.country}>
                        {curr.flag}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-sm text-slate-800 truncate">
                            {curr.country}
                          </span>
                          <span className="text-xs text-blue-600 font-mono font-semibold">
                            ({curr.code})
                          </span>
                          {isBase && (
                            <span className="text-[9px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded">
                              BASE
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 truncate block">
                          {curr.name}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-base font-bold font-mono text-slate-900">
                        {formatCurrencyValue(convertedBasket, curr.code)}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        1 {baseCurrency.code} = {directRate.toFixed(curr.minorUnits > 0 ? 2 : 0)} {curr.code}
                      </span>
                    </div>
                  </div>
                );
              })}

              {targetCurrencies.length === 0 && (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No currencies matched your search &quot;{searchTarget}&quot;
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
