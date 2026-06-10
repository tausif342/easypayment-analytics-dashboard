// ─── Easy Payment Analytics Dashboard — useStats Hook ───────────────────────

import type { DashboardStats, RevenueDataPoint, VolumeDataPoint, MethodDistribution } from '../types';
import { useDashboard } from '../context/DashboardProvider';

export interface UseStatsReturn {
  /** Computed dashboard statistics. */
  stats: DashboardStats | null;
  /** Revenue data points for the line chart. */
  revenueData: RevenueDataPoint[];
  /** Volume data points for the bar chart. */
  volumeData: VolumeDataPoint[];
  /** Payment-method distribution for the pie chart. */
  methodDistribution: MethodDistribution[];
  /** Whether stats are still loading. */
  isLoading: boolean;
  /** Last error, if any. */
  error: string | null;
}

export function useStats(): UseStatsReturn {
  const { stats, revenueData, volumeData, methodDistribution, isLoading, error } = useDashboard();

  return {
    stats,
    revenueData,
    volumeData,
    methodDistribution,
    isLoading,
    error,
  };
}
