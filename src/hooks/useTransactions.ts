// ─── Easy Payment Analytics Dashboard — useTransactions Hook ────────────────

import { useCallback } from 'react';
import type { TransactionFilters, TransactionStatus, PaymentMethod } from '../types';
import { useDashboard } from '../context/DashboardProvider';

export interface UseTransactionsReturn {
  /** Current page of transactions. */
  transactions: ReturnType<typeof useDashboard>['transactions'];
  /** Total number of transactions matching current filters. */
  total: number;
  /** Whether a fetch is in progress. */
  isLoading: boolean;
  /** Last error, if any. */
  error: string | null;
  /** Update filters and trigger a refetch. */
  setFilters: (filters: TransactionFilters) => void;
  /** Convenience: set status filter. */
  filterByStatus: (status: TransactionStatus | undefined) => void;
  /** Convenience: set method filter. */
  filterByMethod: (method: PaymentMethod | undefined) => void;
  /** Go to a specific page. */
  setPage: (page: number) => void;
  /** Manually refetch. */
  refetch: () => void;
}

export function useTransactions(): UseTransactionsReturn {
  const { transactions, totalTransactions, filters, setFilters, isLoading, error, refetch } = useDashboard();

  const filterByStatus = useCallback(
    (status: TransactionStatus | undefined) => setFilters({ ...filters, status, page: 1 }),
    [filters, setFilters],
  );

  const filterByMethod = useCallback(
    (method: PaymentMethod | undefined) => setFilters({ ...filters, method, page: 1 }),
    [filters, setFilters],
  );

  const setPage = useCallback(
    (page: number) => setFilters({ ...filters, page }),
    [filters, setFilters],
  );

  return {
    transactions,
    total: totalTransactions,
    isLoading,
    error,
    setFilters,
    filterByStatus,
    filterByMethod,
    setPage,
    refetch,
  };
}
