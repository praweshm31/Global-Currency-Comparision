# Global Currency & Price Comparator

A fast, interactive, and comprehensive worldwide currency conversion and cross-border price comparison platform. It enables users to compare individual product prices and customizable multi-item shopping carts across 150+ global currencies, complete with live exchange rates, Purchasing Power Parity (PPP) affordability scoring, foreign transaction fee modeling, and CSV/JSON export tools.

---

## Key Features

- **Global Currency Coverage**: Supports 150+ sovereign currencies, national territories, and monetary unions with ISO codes, country flags, and standard symbols.
- **Live Multi-Tier Daily Currency Feed**: Real-time daily FX updates from 5 open financial providers (`Open Exchange Rates`, `ExchangeRate-API`, `FawazAhmed Central Bank Feed via jsDelivr CDN`, `Cloudflare Pages FX Mirror`, and `European Central Bank Frankfurter API`). Includes intelligent 15-minute intra-day caching, automated date-boundary cache invalidation, automated background polling every 5 minutes, tab-focus and online reconnection listeners, and manual one-click live sync.
- **Single Item & Live Conversion**: Convert arbitrary amounts from any base currency to 150+ target currencies in real time with quick multipliers (2x, 10x, 100, 500, 1000).
- **Custom Shopping Cart & Basket Comparison**:
  - Add custom products and services with customized item names, quantities, categories, and prices.
  - Inline editing of existing item prices and labels.
  - Curated preset templates (*Tech Gadgets*, *Travel Bundle*, *Software Subscriptions*, *Daily Essentials*).
  - Multi-currency basket comparison matrix highlighting the highest and lowest regional costs.
  - Local persistence across browser sessions via `localStorage`.
- **Purchasing Power Parity (PPP) Index**: Compare nominal market exchange rates alongside PPP-adjusted price parity and affordability indicators (Very Affordable, Affordable, Moderate, Costly, Very Costly).
- **FX Transaction Fee Simulator**: Simulate credit card foreign transaction fees and banking spreads (0% to 10%) on all conversions and basket totals.
- **7-Day Trend Visualizations**: Interactive SVG sparklines and historical price trajectories for each currency pair.
- **Regional Breakdown & Analytics**: Quick breakdowns across Americas, Europe, Asia Pacific, Middle East & Africa, plus G20 and popular currency filters.
- **Export & Sharing**: Export current conversion rates, multi-currency tables, and custom shopping baskets to formatted CSV and JSON files or copy directly to clipboard.
- **Offline & Fallback Resiliency**: Features a multi-tiered exchange rate provider with automatic fallback to built-in baseline rates if network requests are unavailable.

---

## Tech Stack

- **Framework**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite 6](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Animations**: [Motion](https://motion.dev/)
- **Testing**: [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) + [jsdom](https://github.com/jsdom/jsdom)

---

## Project Structure

```
├── public/                     # Static assets
├── src/
│   ├── __tests__/              # Unit and integration test suite (Vitest + RTL)
│   │   ├── CurrencyConverterBar.test.tsx
│   │   ├── PriceComparisonTable.test.tsx
│   │   ├── ProductBasketCompare.test.tsx
│   │   ├── currencies.test.ts
│   │   └── exchangeRateService.test.ts
│   ├── components/             # React UI components
│   │   ├── CurrencyConverterBar.tsx   # Base currency input & quick actions
│   │   ├── CurrencyDetailModal.tsx    # Single currency deep-dive & trend view
│   │   ├── CurrencySelectModal.tsx    # Searchable modal to pick base currency
│   │   ├── CurrencySparkline.tsx      # SVG historical trend chart
│   │   ├── ExportSummaryModal.tsx     # CSV / JSON export dialog
│   │   ├── FeeCalculatorModal.tsx     # FX fee percentage adjustment
│   │   ├── Header.tsx                 # Top navigation and status bar
│   │   ├── PriceComparisonTable.tsx   # 150+ currency comparison table / grid
│   │   ├── ProductBasketCompare.tsx   # Custom shopping cart & basket comparer
│   │   └── RegionalStats.tsx          # Regional market statistics
│   ├── data/
│   │   ├── currencies.ts       # Currencies dataset (150+ currencies with metadata)
│   │   └── presets.ts          # Default product and shopping cart presets
│   ├── services/
│   │   └── exchangeRateService.ts # Rate fetching, conversion math, PPP calculation
│   ├── types.ts                # TypeScript interfaces and type definitions
│   ├── setupTests.ts           # Vitest setup & Jest DOM matchers
│   ├── App.tsx                 # Main application view & state manager
│   ├── index.css               # Tailwind CSS entrypoint
│   └── main.tsx                # React DOM entrypoint
├── metadata.json               # Application metadata and capabilities
├── package.json                # Project dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── vercel.json                 # Vercel deployment and SPA routing configuration
└── vite.config.ts              # Vite configuration
```

---

## Deploying to Vercel

This repository includes a pre-configured `vercel.json` for zero-configuration deployment to Vercel with single-page application (SPA) routing:

1. Push this repository to **GitHub**.
2. Go to [vercel.com](https://vercel.com) and click **"Add New..." → "Project"**.
3. Import your GitHub repository.
4. Keep the default settings (**Framework Preset**: `Vite`, **Output Directory**: `dist`).
5. Click **"Deploy"**.

---

## Getting Started

### Prerequisites

- Node.js (version 18 or higher recommended)
- npm or yarn

### Installation

```bash
# Clone the repository and install dependencies
npm install
```

### Running Locally

```bash
# Start the local development server on port 3000
npm run dev
```

Open your browser and navigate to `http://localhost:3000`.

### Running Tests

```bash
# Run the automated test suite with Vitest
npm test
```

### Production Build

```bash
# Typecheck and create an optimized production bundle
npm run build
```

---

## Testing Coverage

The application includes automated unit and integration tests covering:
1. **Mathematical Accuracy**: Cross-rate conversions, inverse rates, precision rounding, and zero-minor-unit currencies (e.g., JPY).
2. **Purchasing Power Parity**: Cost-of-living factor calculations and score categorizations.
3. **Shopping Cart Interactions**: Custom product creation, inline editing, quantity adjustments, deletion, and template loading.
4. **Dataset Integrity**: Validation of 150+ global currency codes, flags, symbols, regions, and unique keys.
5. **UI Rendering & Filters**: Real-time searching, region filtering, and view mode switching (table vs. grid).

---

## License

MIT
