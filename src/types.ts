// ─── Easy Payment Analytics Dashboard — Type Definitions ────────────────────

/** Transaction status as returned by the Easy Payment gateway. */
export type TransactionStatus = 'success' | 'failed' | 'pending' | 'cancelled' | 'refunded';

/** Payment method identifiers used by Easy Payment. */
export type PaymentMethod = 'bkash' | 'nagad' | 'rocket' | 'card' | 'bank_transfer' | 'upay' | 'dutch_bangla' | 'other';

/** Shape of a single transaction from the API. */
export interface Transaction {
  id: string;
  orderId: string;
  amount: number;
  currency: string;
  status: TransactionStatus;
  method: PaymentMethod;
  customerEmail?: string;
  customerPhone?: string;
  description?: string;
  createdAt: string;   // ISO-8601
  updatedAt: string;   // ISO-8601
}

/** Paginated transaction response from the API. */
export interface TransactionListResponse {
  data: Transaction[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Merchant profile from the API. */
export interface Merchant {
  id: string;
  name: string;
  email: string;
  businessName: string;
  logo?: string;
  currency: string;
  isActive: boolean;
  createdAt: string;
}

/** Payment method metadata from the API. */
export interface PaymentMethodInfo {
  id: string;
  name: string;
  type: PaymentMethod;
  isActive: boolean;
  logo?: string;
}

/** Stats response from the API (optional endpoint). */
export interface StatsResponse {
  totalRevenue: number;
  totalTransactions: number;
  successRate: number;
  avgAmount: number;
  revenueByDay: { date: string; revenue: number }[];
  volumeByDay: { date: string; count: number }[];
  methodBreakdown: { method: PaymentMethod; count: number; amount: number }[];
}

/** Filter parameters for the transactions endpoint. */
export interface TransactionFilters {
  status?: TransactionStatus;
  method?: PaymentMethod;
  dateFrom?: string;   // ISO-8601 or YYYY-MM-DD
  dateTo?: string;     // ISO-8601 or YYYY-MM-DD
  page?: number;
  limit?: number;
}

/** Preset date range identifiers. */
export type PresetRange = '7d' | '30d' | '90d' | '1y' | 'custom';

/** Date range filter state. */
export interface DateRange {
  preset: PresetRange;
  from: Date;
  to: Date;
}

/** Computed dashboard statistics derived from transactions. */
export interface DashboardStats {
  totalRevenue: number;
  totalTransactions: number;
  successRate: number;
  avgAmount: number;
  /** Percentage change from previous period — null when unavailable. */
  revenueChange: number | null;
  transactionChange: number | null;
  successRateChange: number | null;
  avgAmountChange: number | null;
}

/** Revenue data point for the line chart. */
export interface RevenueDataPoint {
  date: string;
  revenue: number;
}

/** Volume data point for the bar chart. */
export interface VolumeDataPoint {
  label: string;
  count: number;
}

/** Payment method distribution data point for the pie chart. */
export interface MethodDistribution {
  method: PaymentMethod;
  name: string;
  count: number;
  amount: number;
  percentage: number;
}

/** Theme configuration accepted by chart components. */
export interface DashboardTheme {
  /** Primary palette used for charts and accents. */
  colors: string[];
  /** Background of the dashboard surface. */
  background: string;
  /** Text colour for labels and headings. */
  text: string;
  /** Colour for card surfaces. */
  cardBg: string;
  /** Border colour for cards. */
  border: string;
  /** Whether the theme is dark. */
  isDark: boolean;
}

/** Full configuration object for the DashboardProvider. */
export interface DashboardConfig {
  merchantId: string;
  apiKey: string;
  baseUrl: string;
  /** Refresh interval in milliseconds (default 60 000). */
  refreshInterval?: number;
  /** Custom theme — light or dark presets applied automatically when omitted. */
  theme?: Partial<DashboardTheme>;
  /** Default date range preset (default '30d'). */
  defaultRange?: PresetRange;
  /** Currency symbol shown in the UI (default '৳'). */
  currencySymbol?: string;
  /** Locale for date-fns formatting (default 'en-US'). */
  locale?: unknown;
}

/** Sort direction for the transaction table. */
export type SortDirection = 'asc' | 'desc';

/** Sortable columns in the transaction table. */
export type SortableColumn = 'date' | 'amount' | 'status' | 'method';

/** Sort state for the transaction table. */
export interface SortState {
  column: SortableColumn;
  direction: SortDirection;
}

/** Value of the DashboardContext. */
export interface DashboardContextValue {
  config: DashboardConfig;
  merchant: Merchant | null;
  transactions: Transaction[];
  totalTransactions: number;
  filters: TransactionFilters;
  setFilters: (filters: TransactionFilters) => void;
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  theme: DashboardTheme;
  stats: DashboardStats | null;
  revenueData: RevenueDataPoint[];
  volumeData: VolumeDataPoint[];
  methodDistribution: MethodDistribution[];
  paymentMethods: PaymentMethodInfo[];
}
