// ─── Easy Payment Analytics Dashboard — Main Component ──────────────────────

import React from 'react';
import { RefreshCw, AlertCircle, Loader } from 'lucide-react';
import type { DashboardConfig, DashboardTheme } from '../types';
import { DashboardProvider, useDashboard } from '../context/DashboardProvider';
import { StatsCards } from './StatsCards';
import { RevenueChart } from './RevenueChart';
import { TransactionVolumeChart } from './TransactionVolumeChart';
import { PaymentMethodPieChart } from './PaymentMethodPieChart';
import { TransactionTable } from './TransactionTable';
import { DateRangeFilter } from './DateRangeFilter';
import { ExportButton } from './ExportButton';

// ─── Inner dashboard (consumes context) ────────────────────────────────────

function DashboardInner({ currencySymbol }: { currencySymbol?: string }) {
  const { merchant, isLoading, error, refetch, theme, stats } = useDashboard();

  // ── Loading state ────────────────────────────────────────────────────
  if (isLoading && !stats) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, gap: 12, color: theme.text }}>
        <Loader size={32} style={{ animation: 'spin 1s linear infinite' }} />
        <span style={{ fontSize: 14, opacity: 0.6 }}>Loading dashboard data…</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    );
  }

  // ── Error state ──────────────────────────────────────────────────────
  if (error && !stats) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 300, gap: 12, color: '#EF4444' }}>
        <AlertCircle size={32} />
        <span style={{ fontSize: 14 }}>{error}</span>
        <button
          onClick={refetch}
          style={{
            padding: '8px 20px',
            borderRadius: 8,
            border: '1px solid #EF4444',
            background: 'transparent',
            color: '#EF4444',
            fontSize: 13,
            cursor: 'pointer',
          }}
          type="button"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* ── Toolbar ──────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: theme.text }}>
            {merchant?.businessName ?? 'Easy Payment'} Dashboard
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: theme.text, opacity: 0.5 }}>
            Real-time analytics and transaction overview
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <DateRangeFilter />
          <ExportButton currencySymbol={currencySymbol} />
          <button
            onClick={refetch}
            disabled={isLoading}
            type="button"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 8,
              border: `1px solid ${theme.border}`,
              background: theme.cardBg,
              color: theme.text,
              fontSize: 13,
              fontWeight: 500,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.5 : 1,
            }}
          >
            <RefreshCw size={14} style={isLoading ? { animation: 'spin 1s linear infinite' } : undefined} />
            Refresh
          </button>
        </div>
      </div>

      {/* ── Error banner (non-blocking) ──────────────────────────────────── */}
      {error && (
        <div style={{ padding: '10px 16px', borderRadius: 8, background: '#FEE2E2', color: '#991B1B', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* ── Stats ────────────────────────────────────────────────────────── */}
      <StatsCards currencySymbol={currencySymbol} />

      {/* ── Charts row ───────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 20 }}>
        <RevenueChart currencySymbol={currencySymbol} />
        <TransactionVolumeChart />
      </div>

      {/* ── Pie chart + Table row ────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 20 }}>
        <PaymentMethodPieChart currencySymbol={currencySymbol} />
      </div>

      {/* ── Transaction table ────────────────────────────────────────────── */}
      <TransactionTable currencySymbol={currencySymbol} />
    </div>
  );
}

// ─── Public component ──────────────────────────────────────────────────────

export interface AnalyticsDashboardProps {
  /** Dashboard configuration — credentials and endpoint. */
  config: DashboardConfig;
  /** Force dark mode. */
  darkMode?: boolean;
  /** Custom theme overrides. */
  theme?: Partial<DashboardTheme>;
  /** Currency symbol (default '৳'). */
  currencySymbol?: string;
  /** Optional class name for the outer wrapper. */
  className?: string;
  /** Optional inline styles for the outer wrapper. */
  style?: React.CSSProperties;
}

export function AnalyticsDashboard({
  config,
  darkMode,
  currencySymbol = '৳',
  className,
  style,
}: AnalyticsDashboardProps) {
  // Merge theme prop into config so the provider picks it up
  const mergedConfig: DashboardConfig = {
    ...config,
    theme: config.theme,
    currencySymbol,
  };

  // Determine background from theme preset
  const isDark = darkMode ?? (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  const bgColor = isDark ? '#0F172A' : '#F9FAFB';

  return (
    <DashboardProvider config={mergedConfig} darkMode={darkMode}>
      <div
        className={className}
        style={{
          background: bgColor,
          padding: 24,
          borderRadius: 12,
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          minHeight: '100vh',
          boxSizing: 'border-box',
          ...style,
        }}
      >
        <DashboardInner currencySymbol={currencySymbol} />
      </div>
    </DashboardProvider>
  );
}
