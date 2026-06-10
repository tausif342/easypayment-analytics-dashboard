// ─── Easy Payment Analytics Dashboard — React Context ──────────────────────

import React, { createContext, useContext, useEffect, useState, useCallback, useRef, useMemo } from 'react';
import type {
  DashboardConfig,
  DashboardContextValue,
  DashboardTheme,
  Merchant,
  PaymentMethodInfo,
  Transaction,
  TransactionFilters,
  DateRange,
  PresetRange,
  DashboardStats,
  RevenueDataPoint,
  VolumeDataPoint,
  MethodDistribution,
} from '../types';
import { EasyPaymentClient } from '../api/client';
import {
  presetToDateRange,
  dateRangeToFilters,
  computeStats,
  computeRevenueData,
  computeVolumeData,
  computeMethodDistribution,
  LIGHT_THEME,
  DARK_THEME,
} from '../utils';

const DashboardContext = createContext<DashboardContextValue | null>(null);

/** Hook to consume the dashboard context. Throws if used outside the provider. */
export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within a <DashboardProvider>');
  return ctx;
}

// ─── Props ─────────────────────────────────────────────────────────────────

export interface DashboardProviderProps {
  /** Dashboard configuration. */
  config: DashboardConfig;
  /** Render children. */
  children: React.ReactNode;
  /** Force dark mode when true; auto-detect when omitted. */
  darkMode?: boolean;
}

// ─── Provider ──────────────────────────────────────────────────────────────

export function DashboardProvider({ config, children, darkMode }: DashboardProviderProps) {
  const client = useMemo(() => new EasyPaymentClient(config.baseUrl, config.apiKey, config.merchantId), [config.baseUrl, config.apiKey, config.merchantId]);

  // ── State ─────────────────────────────────────────────────────────────
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodInfo[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [filters, setFilters] = useState<TransactionFilters>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const initialRange = presetToDateRange(config.defaultRange ?? '30d');
  const [dateRange, setDateRange] = useState<DateRange>(initialRange);

  // Previous-period transactions for comparison
  const [prevTransactions, setPrevTransactions] = useState<Transaction[]>([]);

  // Auto-refresh timer ref
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Theme ─────────────────────────────────────────────────────────────
  const isDark = darkMode ?? (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  const theme: DashboardTheme = useMemo(() => {
    const base = isDark ? DARK_THEME : LIGHT_THEME;
    return { ...base, ...config.theme };
  }, [isDark, config.theme]);

  // ── Derived data ──────────────────────────────────────────────────────
  const stats: DashboardStats = useMemo(() => computeStats(transactions, prevTransactions), [transactions, prevTransactions]);
  const revenueData: RevenueDataPoint[] = useMemo(() => computeRevenueData(transactions), [transactions]);
  const volumeData: VolumeDataPoint[] = useMemo(() => computeVolumeData(transactions, dateRange), [transactions, dateRange]);
  const methodDistribution: MethodDistribution[] = useMemo(() => computeMethodDistribution(transactions), [transactions]);

  // ── Fetch helpers ─────────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fire independent requests in parallel
      const [merchantData, methodsData, txData] = await Promise.all([
        client.getMerchant(),
        client.getPaymentMethods(),
        client.getTransactions({
          ...filters,
          ...dateRangeToFilters(dateRange),
          page: filters.page ?? 1,
          limit: filters.limit ?? 100,
        }),
      ]);

      setMerchant(merchantData);
      setPaymentMethods(methodsData);
      setTransactions(txData.data);
      setTotalTransactions(txData.total);

      // Fetch previous period for comparison
      const rangeDays = Math.ceil((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24));
      const prevFrom = new Date(dateRange.from.getTime() - rangeDays * 24 * 60 * 60 * 1000);
      const prevTo = new Date(dateRange.from.getTime() - 1);
      try {
        const prevData = await client.getTransactions({
          ...dateRangeToFilters({ preset: 'custom', from: prevFrom, to: prevTo }),
          limit: 100,
        });
        setPrevTransactions(prevData.data);
      } catch {
        setPrevTransactions([]);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch dashboard data';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [client, filters, dateRange]);

  // ── Effects ───────────────────────────────────────────────────────────

  // Initial fetch + refetch on filter / range changes
  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Auto-refresh
  useEffect(() => {
    const interval = config.refreshInterval ?? 60_000;
    timerRef.current = setInterval(fetchAll, interval);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [fetchAll, config.refreshInterval]);

  // ── Context value ─────────────────────────────────────────────────────
  const value: DashboardContextValue = useMemo(
    () => ({
      config,
      merchant,
      transactions,
      totalTransactions,
      filters,
      setFilters,
      dateRange,
      setDateRange,
      isLoading,
      error,
      refetch: fetchAll,
      theme,
      stats,
      revenueData,
      volumeData,
      methodDistribution,
      paymentMethods,
    }),
    [config, merchant, transactions, totalTransactions, filters, dateRange, isLoading, error, fetchAll, theme, stats, revenueData, volumeData, methodDistribution, paymentMethods],
  );

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}
