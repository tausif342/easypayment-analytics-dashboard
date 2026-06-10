# @easypayment/analytics-dashboard

A production-ready, GitHub-publishable React analytics dashboard for the **Easy Payment** gateway. Drop it into any React app, configure your credentials, and get interactive charts, stats, a filterable transaction table, and CSV export — all out of the box.

---

## ✨ Features

| Feature | Description |
|---|---|
| 📊 **Revenue Chart** | Area/line chart showing revenue over time (Recharts) |
| 📈 **Transaction Volume** | Bar chart — daily, weekly, or monthly buckets |
| 🥧 **Payment Method Pie** | Donut chart for bKash, Nagad, Rocket, Card, etc. |
| 🃏 **Stats Cards** | Revenue, transaction count, success rate, avg. amount with period-over-period deltas |
| 📋 **Transaction Table** | Sortable columns, status badges, pagination |
| 📅 **Date Range Filter** | Preset ranges (7 d, 30 d, 90 d, 1 y) + custom picker |
| 📥 **CSV Export** | One-click download of filtered transactions |
| 🌗 **Dark / Light Mode** | Auto-detects system preference or force via prop |
| 🎨 **Custom Theming** | Override any colour, card background, border, etc. |
| 🔄 **Auto-Refresh** | Configurable polling interval |
| 📱 **Responsive** | Mobile-first grid layout |
| 🔌 **Standalone Mode** | Run as a standalone HTML page with zero React setup |

---

## 📦 Installation

```bash
npm install @easypayment/analytics-dashboard
# or
yarn add @easypayment/analytics-dashboard
# or
pnpm add @easypayment/analytics-dashboard
```

### Peer dependencies

```bash
npm install react react-dom
```

---

## 🚀 Quick Start

```tsx
import { AnalyticsDashboard } from '@easypayment/analytics-dashboard';
import '@easypayment/analytics-dashboard/dist/styles.css'; // optional if you add one

function App() {
  return (
    <AnalyticsDashboard
      config={{
        merchantId: 'merchant_123456',
        apiKey: 'sk_live_...',
        baseUrl: 'https://api.easypayment.com',
      }}
    />
  );
}
```

That's it — the dashboard fetches merchant info, transactions, and stats, then renders the full UI.

---

## 📖 API Reference

### `<AnalyticsDashboard>`

The top-level component — wraps the provider and renders the full dashboard.

| Prop | Type | Default | Description |
|---|---|---|---|
| `config` | `DashboardConfig` | **required** | Credentials and endpoint configuration |
| `darkMode` | `boolean` | auto-detected | Force dark or light mode |
| `currencySymbol` | `string` | `'৳'` | Symbol shown next to amounts |
| `className` | `string` | — | CSS class for the outer wrapper |
| `style` | `CSSProperties` | — | Inline styles for the outer wrapper |

### `DashboardConfig`

| Key | Type | Default | Description |
|---|---|---|---|
| `merchantId` | `string` | **required** | Your Easy Payment merchant ID |
| `apiKey` | `string` | **required** | API key for authentication |
| `baseUrl` | `string` | **required** | Gateway base URL (e.g. `https://api.easypayment.com`) |
| `refreshInterval` | `number` | `60000` | Auto-refresh interval in ms |
| `theme` | `Partial<DashboardTheme>` | — | Override theme colours |
| `defaultRange` | `PresetRange` | `'30d'` | Initial date range |
| `currencySymbol` | `string` | `'৳'` | Currency symbol |
| `locale` | `Locale` | `'en-US'` | date-fns locale |

### `<DashboardProvider>`

Use this directly if you want to compose your own layout:

```tsx
import { DashboardProvider, useDashboard, StatsCards, RevenueChart } from '@easypayment/analytics-dashboard';

function MyDashboard() {
  return (
    <DashboardProvider config={config}>
      <CustomLayout />
    </DashboardProvider>
  );
}

function CustomLayout() {
  const { stats, isLoading } = useDashboard();
  if (isLoading) return <p>Loading…</p>;
  return (
    <div>
      <StatsCards />
      <RevenueChart />
    </div>
  );
}
```

### Individual Components

Every chart and widget is exported individually. All accept an optional `theme` and `data` prop so you can use them standalone:

| Component | Key Props |
|---|---|
| `<StatsCards>` | `stats?`, `currencySymbol?` |
| `<RevenueChart>` | `data?`, `height?`, `color?`, `currencySymbol?` |
| `<TransactionVolumeChart>` | `data?`, `height?`, `color?` |
| `<PaymentMethodPieChart>` | `data?`, `height?`, `colorMap?`, `currencySymbol?` |
| `<TransactionTable>` | `transactions?`, `pageSize?`, `currencySymbol?` |
| `<DateRangeFilter>` | `onChange?` |
| `<ExportButton>` | `transactions?`, `filename?`, `label?` |

### Hooks

| Hook | Returns |
|---|---|
| `useDashboard()` | Full context value — merchant, transactions, stats, theme, filters, etc. |
| `useTransactions()` | Transactions + filters + pagination helpers |
| `useStats()` | Stats + chart data + loading state |

### API Client

```ts
import { EasyPaymentClient } from '@easypayment/analytics-dashboard';

const client = new EasyPaymentClient(
  'https://api.easypayment.com',
  'sk_live_...',
  'merchant_123456',
);

const merchant = await client.getMerchant();
const txs      = await client.getTransactions({ status: 'success', limit: 50 });
const stats    = await client.getStats();           // optional endpoint, returns null if unavailable
const methods  = await client.getPaymentMethods();
```

---

## 🎨 Theming

Pass a `theme` object in the config to override any visual token:

```tsx
const config = {
  merchantId: 'merchant_123456',
  apiKey: 'sk_live_...',
  baseUrl: 'https://api.easypayment.com',
  theme: {
    colors: ['#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'],
    background: '#111827',
    cardBg: '#1F2937',
    border: '#374151',
    text: '#F9FAFB',
    isDark: true,
  },
};
```

Or start from a built-in preset and override selectively:

```ts
import { DARK_THEME } from '@easypayment/analytics-dashboard';

const theme = { ...DARK_THEME, colors: ['#FF6B6B', '#4ECDC4', '#45B7D1'] };
```

---

## 🌐 Easy Payment API Endpoints

The dashboard communicates with these endpoints on your gateway:

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/merchant/transactions` | List transactions with filters (`status`, `method`, `dateFrom`, `dateTo`, `page`, `limit`) |
| `GET` | `/api/merchant/me` | Get merchant profile |
| `GET` | `/api/merchant/methods` | List available payment methods |
| `GET` | `/api/merchant/stats` | Get aggregate stats (optional — dashboard computes stats client-side when unavailable) |

All requests include `X-Api-Key` and `X-Merchant-Id` headers.

---

## 🖥️ Standalone Mode

Run the dashboard as a standalone web page without any React build step:

```bash
# From the package root
node standalone/server.js
# → http://localhost:3200
```

Customise the port:

```bash
PORT=8080 node standalone/server.js
```

The standalone page prompts for credentials on first load and persists them to `localStorage`. In production you would bundle the full React app and replace the CDN-based preview.

---

## 🏗️ Project Structure

```
├── src/
│   ├── index.ts                        # Public exports
│   ├── types.ts                        # TypeScript interfaces
│   ├── utils.ts                        # Formatting, aggregation, CSV export
│   ├── api/
│   │   └── client.ts                   # Easy Payment HTTP client
│   ├── context/
│   │   └── DashboardProvider.tsx        # React context + data fetching
│   ├── hooks/
│   │   ├── useTransactions.ts          # Transaction hook
│   │   └── useStats.ts                 # Stats hook
│   └── components/
│       ├── AnalyticsDashboard.tsx       # Main dashboard layout
│       ├── StatsCards.tsx               # KPI stat cards
│       ├── RevenueChart.tsx             # Area/line chart
│       ├── TransactionVolumeChart.tsx   # Bar chart
│       ├── PaymentMethodPieChart.tsx    # Donut/pie chart
│       ├── TransactionTable.tsx         # Sortable table with pagination
│       ├── DateRangeFilter.tsx          # Date range dropdown
│       └── ExportButton.tsx             # CSV export button
├── standalone/
│   ├── index.html                       # Standalone HTML page
│   └── server.js                        # Express-free Node server
├── package.json
├── tsconfig.json
├── README.md
└── LICENSE
```

---

## 🧩 Integration Examples

### Next.js

```tsx
// app/dashboard/page.tsx
'use client';

import { AnalyticsDashboard } from '@easypayment/analytics-dashboard';

export default function DashboardPage() {
  return (
    <AnalyticsDashboard
      config={{
        merchantId: process.env.NEXT_PUBLIC_EP_MERCHANT_ID!,
        apiKey: process.env.NEXT_PUBLIC_EP_API_KEY!,
        baseUrl: process.env.NEXT_PUBLIC_EP_BASE_URL!,
      }}
      darkMode
    />
  );
}
```

### Vite + React

```tsx
import { AnalyticsDashboard } from '@easypayment/analytics-dashboard';

function App() {
  return <AnalyticsDashboard config={...} />;
}
```

---

## 📜 License

MIT © Easy Payment
