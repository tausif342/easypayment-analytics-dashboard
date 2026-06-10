// ─── Easy Payment Analytics Dashboard — Main Exports ────────────────────────

// Components
export { AnalyticsDashboard } from './components/AnalyticsDashboard';
export type { AnalyticsDashboardProps } from './components/AnalyticsDashboard';
export { StatsCards } from './components/StatsCards';
export type { StatsCardsProps } from './components/StatsCards';
export { RevenueChart } from './components/RevenueChart';
export type { RevenueChartProps } from './components/RevenueChart';
export { TransactionVolumeChart } from './components/TransactionVolumeChart';
export type { TransactionVolumeChartProps } from './components/TransactionVolumeChart';
export { PaymentMethodPieChart } from './components/PaymentMethodPieChart';
export type { PaymentMethodPieChartProps } from './components/PaymentMethodPieChart';
export { TransactionTable } from './components/TransactionTable';
export type { TransactionTableProps } from './components/TransactionTable';
export { DateRangeFilter } from './components/DateRangeFilter';
export type { DateRangeFilterProps } from './components/DateRangeFilter';
export { ExportButton } from './components/ExportButton';
export type { ExportButtonProps } from './components/ExportButton';

// Context & Provider
export { DashboardProvider, useDashboard } from './context/DashboardProvider';
export type { DashboardProviderProps } from './context/DashboardProvider';

// Hooks
export { useTransactions } from './hooks/useTransactions';
export type { UseTransactionsReturn } from './hooks/useTransactions';
export { useStats } from './hooks/useStats';
export type { UseStatsReturn } from './hooks/useStats';

// API Client
export { EasyPaymentClient } from './api/client';

// Types
export type {
  Transaction,
  TransactionListResponse,
  TransactionStatus,
  TransactionFilters,
  Merchant,
  PaymentMethodInfo,
  PaymentMethod,
  StatsResponse,
  DateRange,
  PresetRange,
  DashboardStats,
  RevenueDataPoint,
  VolumeDataPoint,
  MethodDistribution,
  DashboardTheme,
  DashboardConfig,
  SortState,
  SortDirection,
  SortableColumn,
  DashboardContextValue,
} from './types';

// Utilities
export {
  METHOD_LABELS,
  METHOD_COLORS,
  STATUS_LABELS,
  STATUS_COLORS,
  formatCurrency,
  formatNumber,
  formatPercent,
  formatDate,
  formatRelativeDate,
  presetToDateRange,
  dateRangeToFilters,
  computeStats,
  computeRevenueData,
  computeVolumeData,
  computeMethodDistribution,
  exportToCSV,
  LIGHT_THEME,
  DARK_THEME,
} from './utils';
