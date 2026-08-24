export interface Currency {
  code: string;
  name: string;
  symbol: string;
  country: string;
  countryCode: string;
  flag: string;
  region: 'North America' | 'South America' | 'Europe' | 'Asia' | 'Africa' | 'Oceania' | 'Middle East' | 'Caribbean';
  pppFactor: number; // Purchasing power parity index benchmark relative to US=1.0 (lower means cheaper local cost of living)
  minorUnits: number;
  popular?: boolean;
}

export interface ExchangeRatesData {
  base: string;
  rates: Record<string, number>;
  timestamp: number;
  lastUpdated: string;
  provider: string;
  isFallback?: boolean;
  date?: string;
  nextUpdate?: string;
}

export interface ProductPreset {
  id: string;
  name: string;
  category: 'Electronics' | 'Subscriptions' | 'Food & Drink' | 'Travel' | 'Clothing' | 'Custom';
  icon: string;
  description: string;
  defaultPriceUSD: number;
}

export interface CartItem {
  id: string;
  name: string;
  category: string;
  price: number; // in base currency
  quantity: number;
}

export interface ComparisonSettings {
  includeFee: boolean;
  feePercentage: number;
  flatFee: number;
  highlightCheapest: boolean;
  showPPP: boolean;
  compactView: boolean;
}

export type SortField = 'price' | 'country' | 'code' | 'ppp' | 'rate';
export type SortOrder = 'asc' | 'desc';

export type TimeFrameOption = '7D' | '30D' | '90D' | '1Y';

export interface HistoricalPoint {
  date: string;
  formattedDate: string;
  rate: number;
}

export interface TrendAnalytics {
  currentRate: number;
  minRate: number;
  maxRate: number;
  avgRate: number;
  pctChange: number;
  recommendation: 'STRONG_BUY' | 'BUY' | 'NEUTRAL' | 'WAIT';
  recommendationText: string;
}

export type TravelCategory = 'stay' | 'food' | 'transport' | 'activities' | 'shopping' | 'buffer' | string;

export interface TravelBudgetItem {
  id: string;
  label: string;
  pct: number;
  iconKey?: string;
  color?: string;
}

export interface TravelExpense {
  id: string;
  title: string;
  category: string;
  amountLocal: number; // in destination currency
  date: string;
}

