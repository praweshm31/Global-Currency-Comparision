import React, { useState, useMemo, useEffect } from 'react';
import {
  Plane,
  Calendar,
  Users,
  Wallet,
  Plus,
  Trash2,
  PieChart as PieIcon,
  Sparkles,
  TrendingDown,
  Receipt,
  Utensils,
  Hotel,
  Compass,
  ShoppingBag,
  Shield,
  RotateCcw,
  Edit3,
  Check,
  Ticket,
  Coffee,
  Wifi,
  Camera,
  Gift,
  Scale,
} from 'lucide-react';
import { Currency, ExchangeRatesData, TravelBudgetItem, TravelExpense } from '../types';
import { ALL_CURRENCIES, CURRENCY_MAP } from '../data/currencies';
import {
  convertAmount,
  formatCurrencyValue,
  getPPPAffordabilityScore,
} from '../services/exchangeRateService';

interface TravelBudgetCalculatorProps {
  homeCurrency: Currency;
  ratesData: ExchangeRatesData | null;
  onOpenTrends?: (from: Currency, to: Currency) => void;
}

interface DestinationPreset {
  id: string;
  name: string;
  country: string;
  currencyCode: string;
  days: number;
  travelers: number;
  budgetHomeUSD: number;
  icon: string;
  tip: string;
}

const DESTINATION_PRESETS: DestinationPreset[] = [
  {
    id: 'tokyo-7d',
    name: 'Tokyo & Kyoto Culture',
    country: 'Japan',
    currencyCode: 'JPY',
    days: 7,
    travelers: 2,
    budgetHomeUSD: 2500,
    icon: '🗼',
    tip: 'Suica/Pasmo transit cards and 7-Eleven ATM withdrawals offer top exchange rates.',
  },
  {
    id: 'bangkok-10d',
    name: 'Thailand Beaches & Street Food',
    country: 'Thailand',
    currencyCode: 'THB',
    days: 10,
    travelers: 2,
    budgetHomeUSD: 1400,
    icon: '🏝️',
    tip: 'High local purchasing power: street food is exceptionally affordable under 100 THB.',
  },
  {
    id: 'paris-8d',
    name: 'Paris & French Riviera',
    country: 'France',
    currencyCode: 'EUR',
    days: 8,
    travelers: 2,
    budgetHomeUSD: 3200,
    icon: '🥐',
    tip: 'Navigo Easy transit passes and lunch set menus (Menu du Jour) provide great savings.',
  },
  {
    id: 'london-5d',
    name: 'London City Highlights',
    country: 'United Kingdom',
    currencyCode: 'GBP',
    days: 5,
    travelers: 1,
    budgetHomeUSD: 1800,
    icon: '🎡',
    tip: 'Contactless cards work across all Underground/Buses with daily fare capping.',
  },
  {
    id: 'dubai-5d',
    name: 'Dubai Luxury & Desert Safari',
    country: 'United Arab Emirates',
    currencyCode: 'AED',
    days: 5,
    travelers: 2,
    budgetHomeUSD: 2400,
    icon: '🐪',
    tip: 'AED is pegged to USD (3.6725 AED/USD); Metro Nol card is great for city transit.',
  },
  {
    id: 'bali-12d',
    name: 'Bali Island Retreat',
    country: 'Indonesia',
    currencyCode: 'IDR',
    days: 12,
    travelers: 2,
    budgetHomeUSD: 1200,
    icon: '🌺',
    tip: 'Use official money changers or authorized ATMs; villa rentals offer tremendous value.',
  },
];

export const DEFAULT_CATEGORY_ALLOWANCES: TravelBudgetItem[] = [
  { id: 'stay', label: 'Accommodation', pct: 35, iconKey: 'hotel', color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
  { id: 'food', label: 'Food & Dining', pct: 25, iconKey: 'utensils', color: 'text-amber-600 bg-amber-50 border-amber-200' },
  { id: 'transport', label: 'Transport & Transit', pct: 15, iconKey: 'compass', color: 'text-blue-600 bg-blue-50 border-blue-200' },
  { id: 'activities', label: 'Activities & Sightseeing', pct: 15, iconKey: 'sparkles', color: 'text-purple-600 bg-purple-50 border-purple-200' },
  { id: 'shopping', label: 'Shopping & Gifts', pct: 5, iconKey: 'shopping', color: 'text-rose-600 bg-rose-50 border-rose-200' },
  { id: 'buffer', label: 'Emergency Buffer', pct: 5, iconKey: 'shield', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
];

export const AVAILABLE_CATEGORY_ICONS: { key: string; label: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
  { key: 'hotel', label: 'Hotel/Stay', icon: Hotel, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
  { key: 'utensils', label: 'Food/Dining', icon: Utensils, color: 'text-amber-600 bg-amber-50 border-amber-200' },
  { key: 'compass', label: 'Transit', icon: Compass, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  { key: 'sparkles', label: 'Activities', icon: Sparkles, color: 'text-purple-600 bg-purple-50 border-purple-200' },
  { key: 'shopping', label: 'Shopping', icon: ShoppingBag, color: 'text-rose-600 bg-rose-50 border-rose-200' },
  { key: 'shield', label: 'Safety/Buffer', icon: Shield, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  { key: 'ticket', label: 'Tickets/Pass', icon: Ticket, color: 'text-cyan-600 bg-cyan-50 border-cyan-200' },
  { key: 'coffee', label: 'Cafes/Drinks', icon: Coffee, color: 'text-amber-700 bg-amber-50 border-amber-300' },
  { key: 'wifi', label: 'SIM/Internet', icon: Wifi, color: 'text-sky-600 bg-sky-50 border-sky-200' },
  { key: 'camera', label: 'Photography', icon: Camera, color: 'text-teal-600 bg-teal-50 border-teal-200' },
  { key: 'gift', label: 'Souvenirs', icon: Gift, color: 'text-pink-600 bg-pink-50 border-pink-200' },
];

export const getCategoryIconComponent = (iconKey?: string) => {
  const match = AVAILABLE_CATEGORY_ICONS.find((i) => i.key === iconKey);
  return match ? match.icon : Sparkles;
};

export const getCategoryColor = (iconKey?: string, fallbackColor?: string) => {
  if (fallbackColor) return fallbackColor;
  const match = AVAILABLE_CATEGORY_ICONS.find((i) => i.key === iconKey);
  return match ? match.color : 'text-slate-700 bg-slate-100 border-slate-200';
};

export const TravelBudgetCalculator: React.FC<TravelBudgetCalculatorProps> = ({
  homeCurrency,
  ratesData,
  onOpenTrends,
}) => {
  // Destination state
  const [destCode, setDestCode] = useState<string>(homeCurrency.code === 'JPY' ? 'USD' : 'JPY');
  const [days, setDays] = useState<number | ''>(7);
  const [travelers, setTravelers] = useState<number>(2);
  const [totalBudgetHome, setTotalBudgetHome] = useState<number | ''>(2000);

  // Category Allowances state with localStorage persistence
  const [categories, setCategories] = useState<TravelBudgetItem[]>(() => {
    try {
      const saved = localStorage.getItem('travel_budget_categories');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_CATEGORY_ALLOWANCES;
  });

  // Category editing mode state
  const [isEditingCategories, setIsEditingCategories] = useState<boolean>(false);
  const [newCatLabel, setNewCatLabel] = useState<string>('');
  const [newCatPct, setNewCatPct] = useState<number | ''>(10);
  const [newCatIconKey, setNewCatIconKey] = useState<string>('ticket');

  // Save categories on change
  useEffect(() => {
    try {
      localStorage.setItem('travel_budget_categories', JSON.stringify(categories));
    } catch {
      // ignore
    }
  }, [categories]);

  // Expense Logger state
  const [expenses, setExpenses] = useState<TravelExpense[]>([
    { id: 'exp-1', title: 'Airport Express Train', category: 'transport', amountLocal: 3200, date: 'Day 1' },
    { id: 'exp-2', title: 'Welcome Dinner & Drinks', category: 'food', amountLocal: 8500, date: 'Day 1' },
  ]);

  // New expense form
  const [newExpenseTitle, setNewExpenseTitle] = useState('');
  const [newExpenseCategory, setNewExpenseCategory] = useState<string>(
    categories.length > 0 ? categories[0].id : 'food'
  );
  const [newExpenseAmount, setNewExpenseAmount] = useState<number | ''>('');

  const destCurrency = CURRENCY_MAP[destCode] || CURRENCY_MAP['EUR'] || homeCurrency;

  // Rate from Home -> Destination
  const conversionRate = useMemo(() => {
    if (!ratesData) return 1;
    return convertAmount(1, homeCurrency.code, destCurrency.code, ratesData.rates, ratesData.base);
  }, [ratesData, homeCurrency.code, destCurrency.code]);

  const numericBudgetHome = typeof totalBudgetHome === 'number' ? totalBudgetHome : (totalBudgetHome === '' ? 0 : Number(totalBudgetHome) || 0);
  const numericDays = typeof days === 'number' && days > 0 ? days : (Number(days) || 1);

  // Total budget in Destination currency
  const totalBudgetDest = useMemo(() => {
    return numericBudgetHome * conversionRate;
  }, [numericBudgetHome, conversionRate]);

  // Daily allowance
  const dailyAllowanceHome = useMemo(() => {
    return numericDays > 0 ? numericBudgetHome / numericDays : 0;
  }, [numericBudgetHome, numericDays]);

  const dailyAllowanceDest = useMemo(() => {
    return numericDays > 0 ? totalBudgetDest / numericDays : 0;
  }, [totalBudgetDest, numericDays]);

  const dailyPerPersonHome = useMemo(() => {
    return travelers > 0 && numericDays > 0 ? numericBudgetHome / (numericDays * travelers) : 0;
  }, [numericBudgetHome, numericDays, travelers]);

  const dailyPerPersonDest = useMemo(() => {
    return travelers > 0 && numericDays > 0 ? totalBudgetDest / (numericDays * travelers) : 0;
  }, [totalBudgetDest, numericDays, travelers]);

  // Total Spent in Destination & Home
  const totalSpentDest = useMemo(() => {
    return expenses.reduce((sum, e) => sum + e.amountLocal, 0);
  }, [expenses]);

  const totalSpentHome = useMemo(() => {
    if (conversionRate === 0) return 0;
    return totalSpentDest / conversionRate;
  }, [totalSpentDest, conversionRate]);

  const remainingBudgetDest = totalBudgetDest - totalSpentDest;
  const spentPercentage = totalBudgetDest > 0 ? Math.min(100, (totalSpentDest / totalBudgetDest) * 100) : 0;

  // Total category percentage allocated
  const totalAllocatedPct = useMemo(() => {
    return categories.reduce((sum, c) => sum + (Number(c.pct) || 0), 0);
  }, [categories]);

  // Destination Purchasing Power Index
  const pppScore = useMemo(() => {
    const usdAmount = convertAmount(
      dailyAllowanceHome,
      homeCurrency.code,
      'USD',
      ratesData?.rates || {},
      ratesData?.base || 'USD'
    );
    return getPPPAffordabilityScore(usdAmount, destCurrency.pppFactor);
  }, [dailyAllowanceHome, homeCurrency.code, destCurrency.pppFactor, ratesData]);

  // Handle Add Custom Category
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatLabel.trim() || newCatPct === '' || Number(newCatPct) <= 0) return;

    const iconItem = AVAILABLE_CATEGORY_ICONS.find((i) => i.key === newCatIconKey) || AVAILABLE_CATEGORY_ICONS[0];
    const newCategory: TravelBudgetItem = {
      id: `cat-${Date.now()}`,
      label: newCatLabel.trim(),
      pct: Number(newCatPct),
      iconKey: newCatIconKey,
      color: iconItem.color,
    };

    setCategories([...categories, newCategory]);
    setNewCatLabel('');
    setNewCatPct(10);
  };

  // Handle Delete Category
  const handleDeleteCategory = (catId: string) => {
    if (categories.length <= 1) {
      alert('You must keep at least one category allowance item.');
      return;
    }
    setCategories(categories.filter((c) => c.id !== catId));
  };

  // Handle Update Category Label
  const handleUpdateCategoryLabel = (catId: string, label: string) => {
    setCategories(categories.map((c) => (c.id === catId ? { ...c, label } : c)));
  };

  // Handle Update Category Percentage
  const handleUpdateCategoryPct = (catId: string, pct: number) => {
    setCategories(categories.map((c) => (c.id === catId ? { ...c, pct: Math.max(0, Math.min(100, pct)) } : c)));
  };

  // Auto balance percentages to sum exactly to 100%
  const handleAutoBalance = () => {
    if (categories.length === 0) return;
    const currentSum = categories.reduce((sum, c) => sum + (c.pct || 0), 0);
    if (currentSum === 0) {
      const evenSplit = Math.round(100 / categories.length);
      setCategories(categories.map((c) => ({ ...c, pct: evenSplit })));
      return;
    }
    let allocated = 0;
    const balanced = categories.map((c, idx) => {
      if (idx === categories.length - 1) {
        const lastPct = Math.max(0, 100 - allocated);
        return { ...c, pct: lastPct };
      }
      const proportional = Math.round((c.pct / currentSum) * 100);
      allocated += proportional;
      return { ...c, pct: proportional };
    });
    setCategories(balanced);
  };

  // Reset Categories to Standard Rule
  const handleResetCategories = () => {
    setCategories(DEFAULT_CATEGORY_ALLOWANCES);
  };

  // Add Expense
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpenseTitle.trim() || !newExpenseAmount || Number(newExpenseAmount) <= 0) return;

    const newExp: TravelExpense = {
      id: `exp-${Date.now()}`,
      title: newExpenseTitle.trim(),
      category: newExpenseCategory || (categories[0] ? categories[0].id : 'food'),
      amountLocal: Number(newExpenseAmount),
      date: `Day ${Math.min(days, Math.floor(expenses.length / 2) + 1)}`,
    };

    setExpenses([newExp, ...expenses]);
    setNewExpenseTitle('');
    setNewExpenseAmount('');
  };

  const handleRemoveExpense = (id: string) => {
    setExpenses(expenses.filter((e) => e.id !== id));
  };

  // Load Preset
  const handleLoadPreset = (preset: DestinationPreset) => {
    setDestCode(preset.currencyCode);
    setDays(preset.days);
    setTravelers(preset.travelers);
    // Convert USD budget into Home currency
    if (ratesData) {
      const budgetInHome = convertAmount(
        preset.budgetHomeUSD,
        'USD',
        homeCurrency.code,
        ratesData.rates,
        ratesData.base
      );
      setTotalBudgetHome(Math.round(budgetInHome / 50) * 50 || 1000);
    } else {
      setTotalBudgetHome(preset.budgetHomeUSD);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-linear-to-r from-blue-700 via-indigo-700 to-sky-700 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
              <Plane className="w-3.5 h-3.5" />
              <span>Trip Expense & Category Planner</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Travel Budget Calculator
            </h2>
            <p className="text-blue-100 text-xs sm:text-sm mt-1 max-w-2xl">
              Plan daily spending limits across 160+ countries, customize category allowances,
              and track real-time local spending with instant home currency conversions.
            </p>
          </div>

          {onOpenTrends && (
            <button
              onClick={() => onOpenTrends(homeCurrency, destCurrency)}
              className="inline-flex items-center space-x-2 px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 font-bold text-xs rounded-xl shadow-md transition shrink-0"
              title="Inspect historical exchange rates"
            >
              <TrendingDown className="w-4 h-4 text-blue-600" />
              <span>30-Day Rate Trend ({homeCurrency.code} → {destCurrency.code})</span>
            </button>
          )}
        </div>
      </div>

      {/* Popular Destination Presets */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
          <span>Popular Travel Itineraries</span>
          <span>Click to Auto-Configure</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {DESTINATION_PRESETS.map((preset) => {
            const isSelected = destCode === preset.currencyCode;
            return (
              <button
                key={preset.id}
                onClick={() => handleLoadPreset(preset)}
                className={`p-3 text-left rounded-2xl border transition relative flex flex-col justify-between ${
                  isSelected
                    ? 'bg-blue-50/90 border-blue-500 shadow-sm ring-1 ring-blue-500'
                    : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xl">{preset.icon}</span>
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-slate-100 rounded text-slate-700">
                      {preset.currencyCode}
                    </span>
                  </div>
                  <div className="font-bold text-xs text-slate-800 line-clamp-1">{preset.name}</div>
                  <div className="text-[11px] text-slate-500">{preset.country}</div>
                </div>
                <div className="text-[10px] font-medium text-blue-600 mt-2">
                  {preset.days} Days • {preset.travelers} Pax
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Trip Configuration Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Destination Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Destination Country & Currency
            </label>
            <select
              value={destCode}
              onChange={(e) => setDestCode(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            >
              {ALL_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.country} ({c.code} - {c.symbol})
                </option>
              ))}
            </select>
            <span className="text-[11px] text-slate-500 mt-1 block">
              1 {homeCurrency.code} = {conversionRate.toFixed(destCurrency.minorUnits > 0 ? 3 : 1)} {destCurrency.code}
            </span>
          </div>

          {/* Total Trip Budget in Home Currency */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Total Budget ({homeCurrency.code})
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-sm font-bold text-slate-400 font-mono">
                {homeCurrency.symbol}
              </span>
              <input
                type="number"
                min="0"
                step="any"
                placeholder="0"
                value={totalBudgetHome}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '') {
                    setTotalBudgetHome('');
                  } else {
                    const num = parseFloat(val);
                    if (!isNaN(num)) {
                      setTotalBudgetHome(Math.max(0, num));
                    }
                  }
                }}
                className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block font-mono">
              ≈ {formatCurrencyValue(totalBudgetDest, destCurrency.code)} local budget
            </span>
          </div>

          {/* Trip Duration */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Trip Duration (Days)
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                min="1"
                max="365"
                value={days}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '') {
                    setDays('');
                  } else {
                    const num = parseInt(val, 10);
                    if (!isNaN(num)) {
                      setDays(Math.max(1, num));
                    }
                  }
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">
              {formatCurrencyValue(dailyAllowanceDest, destCurrency.code)} / day limit
            </span>
          </div>

          {/* Number of Travelers */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Travelers
            </label>
            <div className="flex items-center space-x-2">
              <select
                value={travelers}
                onChange={(e) => setTravelers(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              >
                <option value={1}>1 Traveler (Solo)</option>
                <option value={2}>2 Travelers (Couple)</option>
                <option value={3}>3 Travelers</option>
                <option value={4}>4 Travelers (Family / Group)</option>
                <option value={5}>5+ Group</option>
              </select>
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">
              {formatCurrencyValue(dailyPerPersonDest, destCurrency.code)} / person / day
            </span>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Daily Total Allowance */}
        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Daily Spending Limit</span>
            <Calendar className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-xl font-bold text-slate-800 font-mono">
            {formatCurrencyValue(dailyAllowanceDest, destCurrency.code)}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            ≈ {formatCurrencyValue(dailyAllowanceHome, homeCurrency.code)} / day
          </div>
        </div>

        {/* Per Person Daily Allowance */}
        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Per Person / Day</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-xl font-bold text-slate-800 font-mono">
            {formatCurrencyValue(dailyPerPersonDest, destCurrency.code)}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            ≈ {formatCurrencyValue(dailyPerPersonHome, homeCurrency.code)} per traveler
          </div>
        </div>

        {/* Remaining Balance Tracker */}
        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Remaining Balance</span>
            <Wallet className={`w-4 h-4 ${remainingBudgetDest < 0 ? 'text-rose-600' : 'text-emerald-600'}`} />
          </div>
          <div
            className={`text-xl font-bold font-mono ${
              remainingBudgetDest < 0 ? 'text-rose-600' : 'text-emerald-600'
            }`}
          >
            {formatCurrencyValue(remainingBudgetDest, destCurrency.code)}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {spentPercentage.toFixed(0)}% budget consumed
          </div>
        </div>

        {/* Destination Affordability / PPP Insight */}
        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Local Cost Level</span>
            <Sparkles className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-base font-bold text-slate-800 flex items-center gap-1.5">
            <span>{destCurrency.flag}</span>
            <span>{pppScore.label}</span>
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            PPP Factor: {destCurrency.pppFactor.toFixed(2)}x vs US
          </div>
        </div>
      </div>

      {/* Progress Bar of Budget Utilization */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
        <div className="flex items-center justify-between text-xs mb-2">
          <div className="font-semibold text-slate-700 flex items-center space-x-1.5">
            <Receipt className="w-3.5 h-3.5 text-blue-600" />
            <span>Trip Budget Consumption Progress</span>
          </div>
          <div className="font-mono text-slate-600">
            {formatCurrencyValue(totalSpentDest, destCurrency.code)} of {formatCurrencyValue(totalBudgetDest, destCurrency.code)}
          </div>
        </div>

        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5 border border-slate-200">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              spentPercentage > 90
                ? 'bg-rose-500'
                : spentPercentage > 70
                ? 'bg-amber-500'
                : 'bg-blue-600'
            }`}
            style={{ width: `${Math.min(100, spentPercentage)}%` }}
          ></div>
        </div>
      </div>

      {/* Two Column Layout: Recommended Category Breakdown & Expense Logger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: RECOMMENDED CATEGORY ALLOWANCES (Customizable / Editable) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <PieIcon className="w-4 h-4 text-indigo-600" />
              <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wide">
                RECOMMENDED CATEGORY ALLOWANCES
              </h3>
            </div>

            <div className="flex items-center space-x-2">
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                  totalAllocatedPct === 100
                    ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                    : 'text-amber-700 bg-amber-50 border-amber-200'
                }`}
                title="Sum of all category percentages"
              >
                {totalAllocatedPct}% Allocated
              </span>

              {/* Edit Toggle Button */}
              <button
                type="button"
                onClick={() => setIsEditingCategories(!isEditingCategories)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg flex items-center space-x-1 transition shadow-2xs ${
                  isEditingCategories
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
                aria-label={isEditingCategories ? 'Done editing categories' : 'Edit category allowances'}
              >
                {isEditingCategories ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Done</span>
                  </>
                ) : (
                  <>
                    <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                    <span>Edit</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Helper toolbar when in edit mode */}
          {isEditingCategories && (
            <div className="p-2.5 bg-blue-50/70 border border-blue-200 rounded-xl flex items-center justify-between text-xs text-blue-800">
              <span className="font-medium">Customize category names, budget %, or add/delete items.</span>
              <div className="flex items-center space-x-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleAutoBalance}
                  className="px-2 py-1 bg-white hover:bg-blue-100 text-blue-700 font-semibold rounded-md border border-blue-300 transition text-[11px] flex items-center space-x-1"
                  title="Auto-normalize all percentages to 100%"
                >
                  <Scale className="w-3 h-3" />
                  <span>Auto-Balance</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetCategories}
                  className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-600 font-semibold rounded-md border border-slate-300 transition text-[11px] flex items-center space-x-1"
                  title="Reset to standard 6 categories"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          )}

          {/* List of Category Allowances */}
          <div className="space-y-2.5">
            {categories.map((cat) => {
              const categoryBudgetDest = (totalBudgetDest * (Number(cat.pct) || 0)) / 100;
              const categoryBudgetHome = (numericBudgetHome * (Number(cat.pct) || 0)) / 100;
              const IconComp = getCategoryIconComponent(cat.iconKey);
              const colorClass = getCategoryColor(cat.iconKey, cat.color);

              if (isEditingCategories) {
                return (
                  <div
                    key={cat.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-2 flex-1">
                        <div className={`p-1.5 rounded-lg border ${colorClass} shrink-0`}>
                          <IconComp className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          value={cat.label}
                          onChange={(e) => handleUpdateCategoryLabel(cat.id, e.target.value)}
                          className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                          placeholder="Category name"
                          aria-label={`Edit name for ${cat.label}`}
                        />
                      </div>

                      <div className="flex items-center space-x-1.5 shrink-0">
                        <div className="relative w-18">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={cat.pct}
                            onChange={(e) => handleUpdateCategoryPct(cat.id, Number(e.target.value))}
                            className="w-full pl-2 pr-5 py-1 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800 text-right focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                            aria-label={`Percentage for ${cat.label}`}
                          />
                          <span className="absolute right-2 top-1 text-xs text-slate-400 font-bold">%</span>
                        </div>

                        {/* Delete Category Button */}
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition border border-transparent hover:border-rose-200"
                          title={`Delete ${cat.label}`}
                          aria-label={`Delete ${cat.label}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                      <span>Calculated Allocation:</span>
                      <span className="font-mono font-semibold text-slate-700">
                        {formatCurrencyValue(categoryBudgetDest, destCurrency.code)} (≈ {formatCurrencyValue(categoryBudgetHome, homeCurrency.code)})
                      </span>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={cat.id}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs hover:bg-slate-100/70 transition"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-xl border ${colorClass}`}>
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-800 text-xs block">{cat.label}</span>
                      <span className="text-[11px] text-slate-500 font-medium">{cat.pct}% of total</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-slate-900 font-mono text-sm">
                      {formatCurrencyValue(categoryBudgetDest, destCurrency.code)}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium">
                      ≈ {formatCurrencyValue(categoryBudgetHome, homeCurrency.code)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Category Form (Visible when in Edit Mode) */}
          {isEditingCategories && (
            <form onSubmit={handleAddCategory} className="p-3 bg-blue-50/50 border border-blue-200 rounded-xl space-y-2.5 mt-3">
              <div className="text-xs font-bold text-blue-900 flex items-center gap-1">
                <Plus className="w-3.5 h-3.5 text-blue-600" />
                <span>Add Custom Category Allowance</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-5">
                  <input
                    type="text"
                    placeholder="e.g. Travel Insurance, Nightlife"
                    value={newCatLabel}
                    onChange={(e) => setNewCatLabel(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                    required
                  />
                </div>

                <div className="sm:col-span-3">
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      max="100"
                      placeholder="Budget %"
                      value={newCatPct}
                      onChange={(e) => setNewCatPct(e.target.value ? Number(e.target.value) : '')}
                      className="w-full pl-2 pr-6 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                      required
                    />
                    <span className="absolute right-2 top-1.5 text-xs text-slate-400 font-bold">%</span>
                  </div>
                </div>

                <div className="sm:col-span-4">
                  <select
                    value={newCatIconKey}
                    onChange={(e) => setNewCatIconKey(e.target.value)}
                    className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-700 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                  >
                    {AVAILABLE_CATEGORY_ICONS.map((iconOpt) => (
                      <option key={iconOpt.key} value={iconOpt.key}>
                        {iconOpt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition flex items-center justify-center space-x-1 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Category to Allowances</span>
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Interactive Local Expense Logger */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <Receipt className="w-4 h-4 text-blue-600" />
              <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wide">
                Local Expense Tracker ({destCurrency.code})
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-semibold px-2 py-0.5 bg-slate-100 rounded-full">
              {expenses.length} logged
            </span>
          </div>

          {/* Add Expense Form */}
          <form onSubmit={handleAddExpense} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-5">
                <input
                  type="text"
                  placeholder="Expense description (e.g. Ramen, Metro)"
                  value={newExpenseTitle}
                  onChange={(e) => setNewExpenseTitle(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="sm:col-span-4">
                <select
                  value={newExpenseCategory}
                  onChange={(e) => setNewExpenseCategory(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-700 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label} ({cat.pct}%)
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3 relative">
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  placeholder={`Amount (${destCurrency.symbol})`}
                  value={newExpenseAmount}
                  onChange={(e) => setNewExpenseAmount(e.target.value ? Number(e.target.value) : '')}
                  className="w-full pl-2.5 pr-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition flex items-center justify-center space-x-1 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Local Expense</span>
            </button>
          </form>

          {/* Expense Log List */}
          <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1 text-xs">
            {expenses.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <Receipt className="w-6 h-6 mx-auto mb-1.5 opacity-40" />
                <span>No expenses logged yet. Add your first item above!</span>
              </div>
            ) : (
              expenses.map((exp) => {
                const matchedCategory = categories.find((c) => c.id === exp.category);
                const catLabel = matchedCategory ? matchedCategory.label : exp.category;
                const catColor = matchedCategory
                  ? getCategoryColor(matchedCategory.iconKey, matchedCategory.color)
                  : 'text-slate-700 bg-slate-100 border-slate-200';

                const expHomeValue = conversionRate > 0 ? exp.amountLocal / conversionRate : 0;
                return (
                  <div
                    key={exp.id}
                    className="p-2.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between hover:bg-slate-50 transition"
                  >
                    <div className="flex items-center space-x-2.5">
                      <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-md border ${catColor}`}>
                        {catLabel}
                      </span>
                      <span className="font-semibold text-slate-800">{exp.title}</span>
                    </div>

                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <div className="font-mono font-bold text-slate-800">
                          {formatCurrencyValue(exp.amountLocal, destCurrency.code)}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          ≈ {formatCurrencyValue(expHomeValue, homeCurrency.code)}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveExpense(exp.id)}
                        className="p-1 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-md transition"
                        title="Delete expense"
                        aria-label={`Delete expense ${exp.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
