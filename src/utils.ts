// ─── Easy Payment Analytics Dashboard — Utilities ───────────────────────────

import {
  format,
  formatDistanceToNow,
  parseISO,
  startOfDay,
  endOfDay,
  subDays,
  subWeeks,
  subMonths,
  subYears,
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
  startOfWeek,
  startOfMonth,
  endOfWeek,
  endOfMonth,
  isWithinInterval,
} from 'date-fns';
import type {
  Transaction,
  TransactionFilters,
  TransactionStatus,
  PaymentMethod,
  DateRange,
  PresetRange,
  RevenueDataPoint,
  VolumeDataPoint,
  MethodDistribution,
  DashboardStats,
} from './types';

// ─── Payment method display helpers ────────────────────────────────────────

export const METHOD_LABELS: Record<PaymentMethod, string> = {
  bkash: 'bKash',
  nagad: 'Nagad',
  rocket: 'Rocket',
  card: 'Card',
  bank_transfer: 'Bank Transfer',
  upay: 'Upay',
  dutch_bangla: 'Dutch Bangla',
  other: 'Other',
};

export const METHOD_COLORS: Record<PaymentMethod, string> = {
  bkash: '#E2136E',
  nagad: '#F6921E',
  rocket: '#8C3494',
  card: '#1A73E8',
  bank_transfer: '#34A853',
  upay: '#00B2CC',
  dutch_bangla: '#006A4E',
  other: '#78909C',
};

export const STATUS_LABELS: Record<TransactionStatus, string> = {
  success: 'Success',
  failed: 'Failed',
  pending: 'Pending',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

export const STATUS_COLORS: Record<TransactionStatus, { bg: string; text: string; darkBg: string; darkText: string }> = {
  success: { bg: '#DCFCE7', text: '#166534', darkBg: '#14532D', darkText: '#86EFAC' },
  failed:  { bg: '#FEE2E2', text: '#991B1B', darkBg: '#7F1D1D', darkText: '#FCA5A5' },
  pending: { bg: '#FEF3C7', text: '#92400E', darkBg: '#78350F', darkText: '#FDE68A' },
  cancelled: { bg: '#F1F5F9', text: '#475569', darkBg: '#1E293B', darkText: '#CBD5E1' },
  refunded: { bg: '#E0E7FF', text: '#3730A3', darkBg: '#312E81', darkText: '#C7D2FE' },
};

// ─── Formatting ────────────────────────────────────────────────────────────

export function formatCurrency(amount: number, symbol = '৳'): string {
  return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString('en-US');
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatDate(iso: string, fmt = 'MMM d, yyyy'): string {
  try { return format(parseISO(iso), fmt); } catch { return iso; }
}

export function formatRelativeDate(iso: string): string {
  try { return formatDistanceToNow(parseISO(iso), { addSuffix: true }); } catch { return iso; }
}

// ─── Date range helpers ────────────────────────────────────────────────────

export function presetToDateRange(preset: PresetRange): DateRange {
  const to = endOfDay(new Date());
  let from: Date;
  switch (preset) {
    case '7d':  from = startOfDay(subDays(new Date(), 6)); break;
    case '30d': from = startOfDay(subDays(new Date(), 29)); break;
    case '90d': from = startOfDay(subDays(new Date(), 89)); break;
    case '1y':  from = startOfDay(subYears(new Date(), 1)); break;
    default:    from = startOfDay(subDays(new Date(), 29)); break;
  }
  return { preset, from, to };
}

export function dateRangeToFilters(range: DateRange): Pick<TransactionFilters, 'dateFrom' | 'dateTo'> {
  return {
    dateFrom: range.from.toISOString(),
    dateTo: range.to.toISOString(),
  };
}

// ─── Data aggregation ──────────────────────────────────────────────────────

export function computeStats(
  transactions: Transaction[],
  previousTransactions: Transaction[],
): DashboardStats {
  const successful = transactions.filter(t => t.status === 'success');
  const totalRevenue = successful.reduce((sum, t) => sum + t.amount, 0);
  const totalTransactions = transactions.length;
  const successRate = totalTransactions > 0 ? (successful.length / totalTransactions) * 100 : 0;
  const avgAmount = successful.length > 0 ? totalRevenue / successful.length : 0;

  // Previous period comparison
  const prevSuccessful = previousTransactions.filter(t => t.status === 'success');
  const prevRevenue = prevSuccessful.reduce((sum, t) => sum + t.amount, 0);
  const prevTotal = previousTransactions.length;
  const prevRate = prevTotal > 0 ? (prevSuccessful.length / prevTotal) * 100 : 0;
  const prevAvg = prevSuccessful.length > 0 ? prevRevenue / prevSuccessful.length : 0;

  const pct = (curr: number, prev: number): number | null =>
    prev === 0 ? null : ((curr - prev) / prev) * 100;

  return {
    totalRevenue,
    totalTransactions,
    successRate,
    avgAmount,
    revenueChange: pct(totalRevenue, prevRevenue),
    transactionChange: pct(totalTransactions, prevTotal),
    successRateChange: pct(successRate, prevRate),
    avgAmountChange: pct(avgAmount, prevAvg),
  };
}

export function computeRevenueData(transactions: Transaction[]): RevenueDataPoint[] {
  const successful = transactions.filter(t => t.status === 'success');
  const byDate = new Map<string, number>();
  for (const t of successful) {
    try {
      const day = format(parseISO(t.createdAt), 'yyyy-MM-dd');
      byDate.set(day, (byDate.get(day) || 0) + t.amount);
    } catch { /* skip malformed */ }
  }
  const sorted = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, revenue]) => ({ date, revenue }));
  return sorted;
}

export function computeVolumeData(
  transactions: Transaction[],
  range: DateRange,
): VolumeDataPoint[] {
  const days = Math.ceil((range.to.getTime() - range.from.getTime()) / (1000 * 60 * 60 * 24));

  if (days <= 90) {
    // Daily buckets
    const byDate = new Map<string, number>();
    for (const t of transactions) {
      try {
        const day = format(parseISO(t.createdAt), 'yyyy-MM-dd');
        byDate.set(day, (byDate.get(day) || 0) + 1);
      } catch { /* skip */ }
    }
    const interval = { start: startOfDay(range.from), end: endOfDay(range.to) };
    return eachDayOfInterval(interval).map(d => {
      const key = format(d, 'yyyy-MM-dd');
      return { label: format(d, 'MMM d'), count: byDate.get(key) || 0 };
    });
  }

  // Weekly / monthly buckets for longer ranges
  if (days <= 365) {
    const byWeek = new Map<string, number>();
    for (const t of transactions) {
      try {
        const week = format(startOfWeek(parseISO(t.createdAt)), 'yyyy-MM-dd');
        byWeek.set(week, (byWeek.get(week) || 0) + 1);
      } catch { /* skip */ }
    }
    const interval = { start: startOfDay(range.from), end: endOfDay(range.to) };
    return eachWeekOfInterval(interval).map(d => {
      const key = format(d, 'yyyy-MM-dd');
      return { label: format(d, 'MMM d'), count: byWeek.get(key) || 0 };
    });
  }

  // Monthly
  const byMonth = new Map<string, number>();
  for (const t of transactions) {
    try {
      const m = format(startOfMonth(parseISO(t.createdAt)), 'yyyy-MM-dd');
      byMonth.set(m, (byMonth.get(m) || 0) + 1);
    } catch { /* skip */ }
  }
  const interval = { start: startOfDay(range.from), end: endOfDay(range.to) };
  return eachMonthOfInterval(interval).map(d => {
    const key = format(d, 'yyyy-MM-dd');
    return { label: format(d, 'MMM yyyy'), count: byMonth.get(key) || 0 };
  });
}

export function computeMethodDistribution(transactions: Transaction[]): MethodDistribution[] {
  const map = new Map<PaymentMethod, { count: number; amount: number }>();
  for (const t of transactions) {
    const existing = map.get(t.method) || { count: 0, amount: 0 };
    existing.count += 1;
    existing.amount += t.status === 'success' ? t.amount : 0;
    map.set(t.method, existing);
  }
  const total = Array.from(map.values()).reduce((s, v) => s + v.count, 0);
  return Array.from(map.entries())
    .map(([method, { count, amount }]) => ({
      method,
      name: METHOD_LABELS[method] || method,
      count,
      amount,
      percentage: total > 0 ? (count / total) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

// ─── CSV Export ─────────────────────────────────────────────────────────────

export function exportToCSV(transactions: Transaction[], filename = 'transactions.csv'): void {
  const headers = ['ID', 'Order ID', 'Amount', 'Currency', 'Status', 'Method', 'Date', 'Description'];
  const rows = transactions.map(t => [
    t.id,
    t.orderId,
    t.amount.toFixed(2),
    t.currency,
    t.status,
    METHOD_LABELS[t.method] || t.method,
    t.createdAt,
    t.description ?? '',
  ]);

  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map(r => r.map(String).map(escape).join(','))].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

// ─── Theme presets ──────────────────────────────────────────────────────────

export const LIGHT_THEME = {
  colors: ['#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#F97316', '#6366F1'],
  background: '#F9FAFB',
  text: '#111827',
  cardBg: '#FFFFFF',
  border: '#E5E7EB',
  isDark: false,
};

export const DARK_THEME = {
  colors: ['#34D399', '#FBBF24', '#F87171', '#A78BFA', '#F472B6', '#22D3EE', '#FB923C', '#818CF8'],
  background: '#0F172A',
  text: '#F1F5F9',
  cardBg: '#1E293B',
  border: '#334155',
  isDark: true,
};
